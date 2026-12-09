package com.workspace.auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.repository.Repository;

public interface UserAccountRepository extends Repository<UserAccount, UUID> {
  Optional<UserAccount> findByEmail(String email);
}
