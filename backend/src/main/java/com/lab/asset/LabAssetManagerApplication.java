package com.lab.asset;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Main entry point for the Lab Asset Management System.
 * 
 * This application provides:
 * - JWT-secured REST APIs
 * - Inventory management with stock tracking
 * - Issue/Return workflow for lab items
 * - Analytics and reporting
 */
@SpringBootApplication
@EnableJpaAuditing // Enables automatic population of createdAt/updatedAt fields
public class LabAssetManagerApplication {

    public static void main(String[] args) {
        SpringApplication.run(LabAssetManagerApplication.class, args);
    }
}
