package com.workspace;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Spring scans this package and its child packages for components.
@SpringBootApplication
public class WorkspaceApplication {

  public static void main(String[] args) {
    SpringApplication.run(WorkspaceApplication.class, args);
  }
}
