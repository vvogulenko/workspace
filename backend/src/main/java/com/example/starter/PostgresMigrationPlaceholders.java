package com.example.starter;

import java.util.HashMap;
import org.flywaydb.core.api.configuration.FluentConfiguration;
import org.springframework.boot.flyway.autoconfigure.FlywayConfigurationCustomizer;
import org.springframework.boot.jdbc.autoconfigure.JdbcConnectionDetails;
import org.springframework.stereotype.Component;

@Component
record PostgresMigrationPlaceholders(JdbcConnectionDetails jdbc)
    implements FlywayConfigurationCustomizer {

  @Override
  public void customize(FluentConfiguration configuration) {
    var placeholders = new HashMap<>(configuration.getPlaceholders());
    // Flyway inserts SQL text. Quote the JDBC role as one PostgreSQL identifier.
    placeholders.put("app_role", "\"" + jdbc.getUsername().replace("\"", "\"\"") + "\"");
    configuration.placeholders(placeholders);
  }
}
