package com.lab.asset.exception;

/** Thrown when a business rule is violated (e.g., insufficient stock, invalid return) */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
