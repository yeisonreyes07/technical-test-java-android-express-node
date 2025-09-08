package com.example.pruebaapp.utils;

import android.util.Log;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

public class SecureLogger {
    
    private static final String TAG = "MovistarApp";
    private static final boolean DEBUG_MODE = com.example.pruebaapp.config.AppConfigSimple.isDebugMode();
    
    private static final List<String> SENSITIVE_FIELDS = Arrays.asList(
        "password", "token", "secret", "key", "auth", "authorization",
        "numero_movil", "numeroMovil", "email", "mail", "saldo", "datos",
        "fecha_vencimiento", "fechaVencimiento", "observaciones"
    );
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
        "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b"
    );
    
    private static final Pattern PHONE_PATTERN = Pattern.compile(
        "\\b0(424|414)[0-9]{7}\\b"
    );
    
    private static final Pattern MONEY_PATTERN = Pattern.compile(
        "\\b\\d+\\.\\d{2}\\b"
    );
    
    public static void d(String message) {
        if (DEBUG_MODE) {
            Log.d(TAG, sanitizeMessage(message));
        }
    }
    
    public static void d(String tag, String message) {
        if (DEBUG_MODE) {
            Log.d(tag, sanitizeMessage(message));
        }
    }
    
    public static void i(String message) {
        Log.i(TAG, sanitizeMessage(message));
    }
    
    public static void i(String tag, String message) {
        Log.i(tag, sanitizeMessage(message));
    }
    
    public static void w(String message) {
        Log.w(TAG, sanitizeMessage(message));
    }
    
    public static void w(String tag, String message) {
        Log.w(tag, sanitizeMessage(message));
    }
    
    public static void e(String message) {
        Log.e(TAG, sanitizeMessage(message));
    }
    
    public static void e(String tag, String message) {
        Log.e(tag, sanitizeMessage(message));
    }
    
    public static void e(String tag, String message, Throwable throwable) {
        Log.e(tag, sanitizeMessage(message), throwable);
    }
    
    public static void logHttpResponse(String method, String url, int statusCode, String responseBody) {
        if (DEBUG_MODE) {
            String message = String.format("HTTP %s %s - %d", method, url, statusCode);
            if (responseBody != null && !responseBody.isEmpty()) {
                message += " - Response: " + sanitizeMessage(responseBody);
            }
            Log.d(TAG, message);
        }
    }
    
    public static void logHttpRequest(String method, String url, String requestBody) {
        if (DEBUG_MODE) {
            String message = String.format("HTTP %s %s", method, url);
            if (requestBody != null && !requestBody.isEmpty()) {
                message += " - Request: " + sanitizeMessage(requestBody);
            }
            Log.d(TAG, message);
        }
    }
    
    private static String sanitizeMessage(String message) {
        if (message == null) {
            return "null";
        }
        
        String sanitized = message;
        
        sanitized = EMAIL_PATTERN.matcher(sanitized).replaceAll("[EMAIL_REDACTED]");
        sanitized = PHONE_PATTERN.matcher(sanitized).replaceAll("[PHONE_REDACTED]");
        sanitized = MONEY_PATTERN.matcher(sanitized).replaceAll("[AMOUNT_REDACTED]");
        sanitized = sanitizeJsonFields(sanitized);
        
        return sanitized;
    }
    
    private static String sanitizeJsonFields(String json) {
        if (json == null || !json.contains("{")) {
            return json;
        }
        
        String sanitized = json;
        
        for (String field : SENSITIVE_FIELDS) {
            String pattern = "\"" + field + "\"\\s*:\\s*\"[^\"]*\"";
            sanitized = sanitized.replaceAll(pattern, "\"" + field + "\":\"[REDACTED]\"");
            String numberPattern = "\"" + field + "\"\\s*:\\s*\\d+(\\.\\d+)?";
            sanitized = sanitized.replaceAll(numberPattern, "\"" + field + "\":\"[REDACTED]\"");
        }
        
        return sanitized;
    }
    
    public static void logUserData(String operation, String userId, String additionalInfo) {
        if (DEBUG_MODE) {
            String message = String.format("User operation: %s, UserID: %s", operation, userId);
            if (additionalInfo != null && !additionalInfo.isEmpty()) {
                message += ", Info: " + sanitizeMessage(additionalInfo);
            }
            Log.d(TAG, message);
        }
    }
    
    public static void logNetworkOperation(String operation, String endpoint, boolean success) {
        String message = String.format("Network operation: %s, Endpoint: %s, Success: %s", 
            operation, endpoint, success);
        Log.i(TAG, message);
    }
    
    public static void logNetworkError(String operation, String endpoint, String error) {
        String message = String.format("Network error: %s, Endpoint: %s, Error: %s", 
            operation, endpoint, sanitizeMessage(error));
        Log.e(TAG, message);
    }
}
