package com.workspace.auth;

import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
class AccountRegistration {
  private final JdbcClient jdbc;
  private final PasswordEncoder passwords;

  AccountRegistration(JdbcClient jdbc, PasswordEncoder passwords) {
    this.jdbc = jdbc;
    this.passwords = passwords;
  }

  Optional<UUID> create(String email, String password, String fullName, UserAccount.Role role) {
    return jdbc.sql(
            """
        INSERT INTO users (email, password_hash, full_name, role)
        VALUES (:email, :passwordHash, :fullName, :role)
        ON CONFLICT (email) DO NOTHING
        RETURNING id
        """)
        .param("email", normalizeEmail(email))
        .param("passwordHash", passwords.encode(password))
        .param("fullName", fullName.strip())
        .param("role", role.name())
        .query(UUID.class)
        .optional();
  }

  static String normalizeEmail(String email) {
    return email.strip().toLowerCase(Locale.ROOT);
  }
}
