package com.example.pruebaapp.config;

public class AppConfigSimple {
    
    public static boolean isDebugMode() {
        return true; // Cambiar a false para builds de producción
    }
    
    public static boolean isReleaseMode() {
        return !isDebugMode();
    }
    
    public static int getUsuarioCacheTimeMinutes() {
        return isDebugMode() ? 1 : 5; // 1 minuto en debug, 5 en producción
    }
    
    public static int getLineaCacheTimeMinutes() {
        return isDebugMode() ? 1 : 5; // 1 minuto en debug, 5 en producción
    }
    
    public static int getCupoCacheTimeMinutes() {
        return isDebugMode() ? 1 : 2; // 1 minuto en debug, 2 en producción
    }
    
    public static int getConnectionTimeoutSeconds() {
        return isDebugMode() ? 10 : 30; // 10 segundos en debug, 30 en producción
    }
    
    public static int getReadTimeoutSeconds() {
        return isDebugMode() ? 10 : 30; // 10 segundos en debug, 30 en producción
    }
    
    public static int getWriteTimeoutSeconds() {
        return isDebugMode() ? 10 : 30; // 10 segundos en debug, 30 en producción
    }
    
    public static boolean isDetailedLoggingEnabled() {
        return isDebugMode();
    }
    
    public static boolean isNetworkLoggingEnabled() {
        return isDebugMode();
    }
    
    public static boolean isCacheLoggingEnabled() {
        return isDebugMode();
    }
    
    public static boolean isTestingMode() {
        return isDebugMode();
    }
    
    public static boolean useMockData() {
        return isTestingMode() || isDebugMode();
    }
    
    public static int getMaxRetryAttempts() {
        return isDebugMode() ? 2 : 3;
    }
    
    public static int getRetryDelaySeconds() {
        return isDebugMode() ? 1 : 2;
    }
    
    public static int getMaxCacheSize() {
        return isDebugMode() ? 50 : 100; // 50 elementos en debug, 100 en producción
    }
    
    public static boolean isStrictValidationEnabled() {
        return isReleaseMode();
    }
    
    public static boolean isLogSanitizationEnabled() {
        return isReleaseMode();
    }
    
    public static boolean isSslVerificationEnabled() {
        return isReleaseMode();
    }
    
    public static boolean areAnimationsEnabled() {
        return !isTestingMode();
    }
    
    public static boolean areVisualEffectsEnabled() {
        return !isTestingMode();
    }
    
    public static int getAnimationDurationMs() {
        return isDebugMode() ? 100 : 300; // Animaciones más rápidas en debug
    }
    
    public static int getMaxItemsPerPage() {
        return isDebugMode() ? 10 : 20;
    }
    
    public static boolean isAutoPaginationEnabled() {
        return isReleaseMode();
    }
    
    public static int getNetworkBufferSize() {
        return isDebugMode() ? 1024 : 8192; // 1KB en debug, 8KB en producción
    }
    
    public static String getConfigInfo() {
        return String.format("Debug: %s, Cache: %d min, Timeout: %d sec, Retries: %d",
            isDebugMode(),
            getUsuarioCacheTimeMinutes(),
            getConnectionTimeoutSeconds(),
            getMaxRetryAttempts()
        );
    }
    
    public static boolean isConfigValid() {
        return getUsuarioCacheTimeMinutes() > 0 &&
               getConnectionTimeoutSeconds() > 0 &&
               getMaxRetryAttempts() > 0 &&
               getMaxCacheSize() > 0;
    }
}
