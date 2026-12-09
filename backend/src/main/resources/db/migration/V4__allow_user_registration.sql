GRANT INSERT (email, password_hash, full_name, role)
    ON TABLE users TO ${app_role};
