package com.example.pruebaapp.utils;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;

/**
 * Utilidades para verificar estado de la red
 */
public class NetworkUtils {
    
    /**
     * Verificar si hay conexión a internet disponible
     */
    public static boolean isNetworkAvailable(Context context) {
        ConnectivityManager connectivityManager = 
            (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
        
        if (connectivityManager != null) {
            NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
            return activeNetworkInfo != null && activeNetworkInfo.isConnected();
        }
        
        return false;
    }
    
    /**
     * Verificar si la conexión es WiFi
     */
    public static boolean isWifiConnected(Context context) {
        ConnectivityManager connectivityManager = 
            (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
        
        if (connectivityManager != null) {
            NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
            return activeNetworkInfo != null && 
                   activeNetworkInfo.isConnected() && 
                   activeNetworkInfo.getType() == ConnectivityManager.TYPE_WIFI;
        }
        
        return false;
    }
    
    /**
     * Verificar si la conexión es móvil
     */
    public static boolean isMobileConnected(Context context) {
        ConnectivityManager connectivityManager = 
            (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
        
        if (connectivityManager != null) {
            NetworkInfo activeNetworkInfo = connectivityManager.getActiveNetworkInfo();
            return activeNetworkInfo != null && 
                   activeNetworkInfo.isConnected() && 
                   activeNetworkInfo.getType() == ConnectivityManager.TYPE_MOBILE;
        }
        
        return false;
    }
    
    /**
     * Obtener tipo de conexión como string
     */
    public static String getConnectionType(Context context) {
        if (isWifiConnected(context)) {
            return "WiFi";
        } else if (isMobileConnected(context)) {
            return "Mobile";
        } else if (isNetworkAvailable(context)) {
            return "Other";
        } else {
            return "None";
        }
    }
}
