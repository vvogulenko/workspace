package com.workspace.auth;

import jakarta.validation.Validator;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
class AdminBootstrap implements ApplicationRunner {
  private final Environment environment;
  private final Validator validator;
  private final AccountRegistration registration;
  private final UserAccountRepository accounts;

  AdminBootstrap(
      Environment environment,
      Validator validator,
      AccountRegistration registration,
      UserAccountRepository accounts) {
    this.environment = environment;
    this.validator = validator;
    this.registration = registration;
    this.accounts = accounts;
  }

  @Override
  public void run(ApplicationArguments args) {
    var email = environment.getProperty("WORKSPACE_ADMIN_EMAIL", "");
    var password = environment.getProperty("WORKSPACE_ADMIN_PASSWORD", "");
    if (email.isEmpty() && password.isEmpty()) {
      return;
    }

    email = AccountRegistration.normalizeEmail(email);
    var input = new AuthController.RegistrationRequest(email, password, "Workspace Administrator");
    if (!validator.validate(input).isEmpty()) {
      throw new IllegalStateException(
          "Set a valid administrator email and a password of 10 to 128 characters containing at least one special character.");
    }

    if (accounts.findByEmail(email).isEmpty()) {
      registration.create(email, password, input.fullName(), UserAccount.Role.ADMIN);
    }
    if (accounts
        .findByEmail(email)
        .filter(account -> account.getRole() == UserAccount.Role.ADMIN)
        .isEmpty()) {
      throw new IllegalStateException(
          "The administrator email belongs to an existing account without the ADMIN role.");
    }
  }
}
