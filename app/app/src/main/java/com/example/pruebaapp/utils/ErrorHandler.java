package com.example.pruebaapp.utils;

import android.content.Context;
import android.widget.Toast;
import androidx.annotation.StringRes;
import com.example.pruebaapp.R;

/**
 * Proporciona mensajes de error 
 */
public class ErrorHandler {
    
    private static final String TAG = "ErrorHandler";
    
    /**
     * Manejar error de red
     */
    public static void handleNetworkError(Context context, Throwable throwable) {
        String message = getNetworkErrorMessage(throwable);
        showErrorToast(context, message);
        SecureLogger.logNetworkError("network_error", "unknown", throwable.getMessage());
    }
    
    /**
     * Manejar error de API
     */
    public static void handleApiError(Context context, int statusCode, String message) {
        String userMessage = getApiErrorMessage(statusCode, message);
        showErrorToast(context, userMessage);
        SecureLogger.e(TAG, "API Error: " + statusCode + " - " + message);
    }
    
    /**
     * Manejar error de validación
     */
    public static void handleValidationError(Context context, String field, String error) {
        String message = context.getString(R.string.error_validation, field, error);
        showErrorToast(context, message);
        SecureLogger.w(TAG, "Validation Error: " + field + " - " + error);
    }
    
    /**
     * Manejar error de caché
     */
    public static void handleCacheError(Context context, String operation) {
        String message = context.getString(R.string.error_cache, operation);
        showErrorToast(context, message);
        SecureLogger.e(TAG, "Cache Error: " + operation);
    }
    
    /**
     * Manejar error genérico
     */
    public static void handleGenericError(Context context, String message) {
        showErrorToast(context, message);
        SecureLogger.e(TAG, "Generic Error: " + message);
    }
    
    /**
     * Mostrar toast de error
     */
    private static void showErrorToast(Context context, String message) {
        if (context != null) {
            Toast.makeText(context, message, Toast.LENGTH_LONG).show();
        }
    }
    
    /**
     * Obtener mensaje de error de red user-friendly
     */
    private static String getNetworkErrorMessage(Throwable throwable) {
        if (throwable == null) {
            return "Error de conexión desconocido";
        }
        
        String message = throwable.getMessage();
        if (message == null) {
            return "Error de conexión";
        }
        
        // Mensajes específicos para diferentes tipos de errores
        if (message.contains("timeout") || message.contains("TimeoutException")) {
            return "Tiempo de espera agotado. Verifica tu conexión a internet.";
        } else if (message.contains("connect") || message.contains("ConnectException")) {
            return "No se puede conectar al servidor. Verifica tu conexión a internet.";
        } else if (message.contains("resolve") || message.contains("UnknownHostException")) {
            return "No se puede resolver el servidor. Verifica tu conexión a internet.";
        } else if (message.contains("SSL") || message.contains("CertificateException")) {
            return "Error de seguridad en la conexión.";
        } else if (message.contains("404")) {
            return "Servicio no encontrado. Intenta más tarde.";
        } else if (message.contains("500")) {
            return "Error del servidor. Intenta más tarde.";
        } else if (message.contains("401") || message.contains("403")) {
            return "No tienes permisos para acceder a este recurso.";
        } else {
            return "Error de conexión: " + message;
        }
    }
    
    /**
     * Obtener mensaje de error de API user-friendly
     */
    private static String getApiErrorMessage(int statusCode, String message) {
        switch (statusCode) {
            case 400:
                return "Datos inválidos. Verifica la información enviada.";
            case 401:
                return "No autorizado. Inicia sesión nuevamente.";
            case 403:
                return "Acceso denegado. No tienes permisos para esta acción.";
            case 404:
                return "Recurso no encontrado.";
            case 409:
                return "Conflicto. El recurso ya existe o está en uso.";
            case 422:
                return "Datos de entrada inválidos: " + (message != null ? message : "");
            case 429:
                return "Demasiadas solicitudes. Espera un momento antes de intentar nuevamente.";
            case 500:
                return "Error interno del servidor. Intenta más tarde.";
            case 502:
                return "Servidor no disponible. Intenta más tarde.";
            case 503:
                return "Servicio temporalmente no disponible. Intenta más tarde.";
            default:
                if (message != null && !message.isEmpty()) {
                    return message;
                } else {
                    return "Error del servidor (Código: " + statusCode + ")";
                }
        }
    }
    
    /**
     * Obtener mensaje de error por código de estado
     */
    public static String getErrorMessageByCode(int statusCode) {
        switch (statusCode) {
            case 400:
                return "Solicitud inválida";
            case 401:
                return "No autorizado";
            case 403:
                return "Acceso denegado";
            case 404:
                return "No encontrado";
            case 409:
                return "Conflicto";
            case 422:
                return "Datos inválidos";
            case 429:
                return "Demasiadas solicitudes";
            case 500:
                return "Error del servidor";
            case 502:
                return "Servidor no disponible";
            case 503:
                return "Servicio no disponible";
            default:
                return "Error desconocido";
        }
    }
    
    /**
     * Verificar si el error es recuperable
     */
    public static boolean isRecoverableError(Throwable throwable) {
        if (throwable == null) return false;
        
        String message = throwable.getMessage();
        if (message == null) return false;
        
        // Errores recuperables
        return message.contains("timeout") ||
               message.contains("connect") ||
               message.contains("resolve") ||
               message.contains("500") ||
               message.contains("502") ||
               message.contains("503");
    }
    
    /**
     * Obtener tiempo de retry sugerido en segundos
     */
    public static int getRetryDelaySeconds(Throwable throwable) {
        if (throwable == null) return 5;
        
        String message = throwable.getMessage();
        if (message == null) return 5;
        
        if (message.contains("timeout")) {
            return 3;
        } else if (message.contains("500") || message.contains("502") || message.contains("503")) {
            return 10;
        } else if (message.contains("429")) {
            return 30;
        } else {
            return 5;
        }
    }
}
