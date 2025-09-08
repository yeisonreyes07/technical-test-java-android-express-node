package com.example.pruebaapp.utils;

import com.example.pruebaapp.BuildConfig;

public class BuildConfigHelper {
    
    public static boolean isDebug() {
        return BuildConfig.DEBUG;
    }
    
    public static boolean isRelease() {
        return !BuildConfig.DEBUG;
    }
    
    public static String getApplicationId() {
        return BuildConfig.APPLICATION_ID;
    }
    
    public static String getVersionName() {
        return BuildConfig.VERSION_NAME;
    }
    
    public static int getVersionCode() {
        return BuildConfig.VERSION_CODE;
    }
    
    public static String getBuildType() {
        return BuildConfig.BUILD_TYPE;
    }
    
    public static boolean isDevelopmentBuild() {
        return "debug".equals(BuildConfig.BUILD_TYPE);
    }
    
    public static boolean isProductionBuild() {
        return "release".equals(BuildConfig.BUILD_TYPE);
    }
    
    public static String getBuildInfo() {
        return String.format("App: %s, Version: %s (%d), Build: %s, Debug: %s",
            getApplicationId(),
            getVersionName(),
            getVersionCode(),
            getBuildType(),
            isDebug()
        );
    }
}
