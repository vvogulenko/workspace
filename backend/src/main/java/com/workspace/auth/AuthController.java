package com.workspace.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.AccountStatusException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class AuthController {
  private final AuthenticationManager authentication;
  private final SessionAuthenticationStrategy sessions;
  private final SecurityContextRepository contexts;
  private final UserAccountRepository accounts;
  private final AccountRegistration registration;

  AuthController(
      AuthenticationManager authentication,
      SessionAuthenticationStrategy sessions,
      SecurityContextRepository contexts,
      UserAccountRepository accounts,
      AccountRegistration registration) {
    this.authentication = authentication;
    this.sessions = sessions;
    this.contexts = contexts;
    this.accounts = accounts;
    this.registration = registration;
  }

  @GetMapping("/bootstrap")
  ResponseEntity<BootstrapResponse> bootstrap(Authentication current, HttpServletRequest request) {
    return ResponseEntity.ok()
        .cacheControl(CacheControl.noStore())
        .body(new BootstrapResponse(currentProfile(current, request)));
  }

  @PostMapping(path = "/auth/register", consumes = MediaType.APPLICATION_JSON_VALUE)
  ResponseEntity<?> register(
      @Valid @RequestBody RegistrationRequest input, HttpServletRequest request) {
    var email = AccountRegistration.normalizeEmail(input.email());
    if (email.length() > 254) {
      return invalidRequest(request);
    }
    var fullName = input.fullName().strip();
    var role = UserAccount.Role.EMPLOYEE;
    var id = registration.create(email, input.password(), fullName, role);
    if (id.isEmpty()) {
      return problem(
          request, HttpStatus.CONFLICT, "EMAIL_ALREADY_REGISTERED", "Email is already registered.");
    }
    return ResponseEntity.status(HttpStatus.CREATED)
        .cacheControl(CacheControl.noStore())
        .body(new UserProfile(id.get(), email, fullName, role, null));
  }

  @PostMapping(path = "/auth/login", consumes = MediaType.APPLICATION_JSON_VALUE)
  ResponseEntity<?> login(
      @Valid @RequestBody LoginRequest credentials,
      HttpServletRequest request,
      HttpServletResponse response) {
    Authentication result;
    try {
      result =
          authentication.authenticate(
              UsernamePasswordAuthenticationToken.unauthenticated(
                  credentials.email(), credentials.password()));
    } catch (BadCredentialsException | AccountStatusException failure) {
      return problem(
          request, HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    var account = activeAccount(result);
    if (account == null) {
      return problem(
          request, HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    sessions.onAuthentication(result, request, response);
    var context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(result);
    SecurityContextHolder.setContext(context);
    contexts.saveContext(context, request, response);
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(profile(account));
  }

  @GetMapping("/auth/user")
  ResponseEntity<?> user(Authentication current, HttpServletRequest request) {
    var user = currentProfile(current, request);
    if (user == null) {
      return problem(
          request, HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "A valid session is required.");
    }
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(user);
  }

  private UserProfile currentProfile(Authentication current, HttpServletRequest request) {
    if (current == null) {
      return null;
    }
    var account = activeAccount(current);
    if (account == null) {
      var session = request.getSession(false);
      if (session != null) {
        session.invalidate();
      }
      SecurityContextHolder.clearContext();
      return null;
    }
    return profile(account);
  }

  @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
  ResponseEntity<ProblemDetail> invalidRequest(HttpServletRequest request) {
    return problem(
        request,
        HttpStatus.BAD_REQUEST,
        "VALIDATION_ERROR",
        "Check the submitted account details.");
  }

  private UserAccount activeAccount(Authentication principal) {
    return accounts
        .findByEmail(principal.getName())
        .filter(account -> account.getStatus() == UserAccount.Status.ACTIVE)
        .orElse(null);
  }

  private static UserProfile profile(UserAccount account) {
    return new UserProfile(
        account.getId(),
        account.getEmail(),
        account.getFullName(),
        account.getRole(),
        account.getAvatarUrl());
  }

  private static ResponseEntity<ProblemDetail> problem(
      HttpServletRequest request, HttpStatus status, String code, String detail) {
    return ResponseEntity.status(status)
        .cacheControl(CacheControl.noStore())
        .contentType(MediaType.APPLICATION_PROBLEM_JSON)
        .body(AuthProblems.body(request, status, code, detail));
  }

  record BootstrapResponse(UserProfile user) {}

  record LoginRequest(
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(max = 1024) String password) {}

  record RegistrationRequest(
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(min = 10, max = 128) @Pattern(regexp = "(?s).*[\\p{P}\\p{S}].*")
          String password,
      @NotBlank @Size(max = 120) String fullName) {}

  record UserProfile(
      UUID id, String email, String fullName, UserAccount.Role role, String avatarUrl) {}
}
