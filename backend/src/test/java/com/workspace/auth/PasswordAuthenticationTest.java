package com.workspace.auth;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

class PasswordAuthenticationTest {
  private static final String EMAIL = "employee@example.test";
  private static final String PASSWORD = "test-passphrase";
  private final UserAccountRepository accounts = mock(UserAccountRepository.class);
  private final SecurityConfiguration security = new SecurityConfiguration();
  private final AuthenticationManager authentication =
      security.authenticationManager(
          new WorkspaceUserDetailsService(accounts), security.passwordEncoder());

  @BeforeEach
  void setUpAccount() {
    stubAccount(EMAIL, UserAccount.Status.ACTIVE);
  }

  @Test
  void authenticatesWithNormalizedEmailAndAccountRole() {
    var result =
        authentication.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(
                " Employee@Example.Test ", PASSWORD));

    assertTrue(result.isAuthenticated());
    assertTrue(
        result.getAuthorities().stream()
            .anyMatch(role -> role.getAuthority().equals("ROLE_EMPLOYEE")));
  }

  @Test
  void rejectsIncorrectPasswordAndUnknownEmail() {
    assertThrows(
        BadCredentialsException.class,
        () ->
            authentication.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(EMAIL, "wrong")));
    assertThrows(
        BadCredentialsException.class,
        () ->
            authentication.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(
                    "missing@example.test", PASSWORD)));
  }

  @Test
  void rejectsDisabledAccount() {
    var disabledEmail = "disabled@example.test";
    stubAccount(disabledEmail, UserAccount.Status.DISABLED);

    assertThrows(
        DisabledException.class,
        () ->
            authentication.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(disabledEmail, PASSWORD)));
  }

  @Test
  void storesArgon2idAlgorithmAndParametersInHash() {
    var encoder = security.passwordEncoder();
    var encoded = encoder.encode(PASSWORD);

    assertTrue(encoded.startsWith("{argon2id}$argon2id$v=19$m=19456,t=2,p=1$"));
    assertTrue(encoder.matches(PASSWORD, encoded));
    assertFalse(encoder.matches("wrong", encoded));
  }

  private void stubAccount(String email, UserAccount.Status status) {
    var account = mock(UserAccount.class);
    when(account.getEmail()).thenReturn(email);
    when(account.getPasswordHash()).thenReturn(security.passwordEncoder().encode(PASSWORD));
    when(account.getRole()).thenReturn(UserAccount.Role.EMPLOYEE);
    when(account.getStatus()).thenReturn(status);
    when(accounts.findByEmail(email)).thenReturn(Optional.of(account));
  }
}
