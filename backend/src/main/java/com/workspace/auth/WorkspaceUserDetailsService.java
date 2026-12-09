package com.workspace.auth;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class WorkspaceUserDetailsService implements UserDetailsService {
  private final UserAccountRepository accounts;

  public WorkspaceUserDetailsService(UserAccountRepository accounts) {
    this.accounts = accounts;
  }

  @Override
  public UserDetails loadUserByUsername(String username) {
    var email = AccountRegistration.normalizeEmail(username);
    UserAccount account =
        this.accounts
            .findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Account not found"));

    return User.withUsername(account.getEmail())
        .password(account.getPasswordHash())
        .roles(account.getRole().name())
        .disabled(account.getStatus() != UserAccount.Status.ACTIVE)
        .build();
  }
}
