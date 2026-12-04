package com.example.starter;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;
import org.flywaydb.core.api.configuration.FluentConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.jdbc.autoconfigure.JdbcConnectionDetails;

class PostgresMigrationPlaceholdersTest {

  @Test
  void quotesTheApplicationRoleAndPreservesOtherPlaceholders() {
    var jdbc =
        new JdbcConnectionDetails() {
          @Override
          public String getUsername() {
            return "app\"reader";
          }

          @Override
          public String getPassword() {
            return "";
          }

          @Override
          public String getJdbcUrl() {
            return "jdbc:postgresql://localhost/starter";
          }
        };
    var configuration = new FluentConfiguration().placeholders(Map.of("schema", "public"));

    new PostgresMigrationPlaceholders(jdbc).customize(configuration);

    assertEquals(
        Map.of("schema", "public", "app_role", "\"app\"\"reader\""),
        configuration.getPlaceholders());
  }
}
