package com.lab.asset.exception;

/** Thrown when attempting to create a resource that already exists (unique constraint) */
public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String message) {
        super(message);
    }
}
