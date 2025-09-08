package com.example.pruebaapp.data.network;

import com.example.pruebaapp.data.api.MovistarApiService;
import com.example.pruebaapp.utils.SecureLogger;

import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class NetworkConfig {
    
    private static final String BASE_URL = "http://192.168.0.239:3000/api/mobile/";
    
    private static Retrofit retrofit;
    private static MovistarApiService apiService;
    
    /**
     * Configurar interceptor de logging seguro para debugging
     */
    private static HttpLoggingInterceptor getLoggingInterceptor() {
        HttpLoggingInterceptor loggingInterceptor = new HttpLoggingInterceptor(message -> {
            // Usar SecureLogger para sanitizar logs
            SecureLogger.d("HTTP", message);
        });
        
        // debung mode
        if (com.example.pruebaapp.config.AppConfigSimple.isDebugMode()) {
            loggingInterceptor.setLevel(HttpLoggingInterceptor.Level.BODY);
        } else {
            loggingInterceptor.setLevel(HttpLoggingInterceptor.Level.NONE);
        }
        
        return loggingInterceptor;
    }
    
    /**
     * cliente OkHttp con interceptors y timeout
     */
    private static OkHttpClient getOkHttpClient() {
        return new OkHttpClient.Builder()
                .addInterceptor(getLoggingInterceptor())
                .addInterceptor(chain -> {
                    
                    Request request = chain.request().newBuilder()
                            .addHeader("Content-Type", "application/json")
                            .addHeader("Accept", "application/json")
                            .addHeader("User-Agent", "PruebaApp-Android/1.0")
                            .build();
                    return chain.proceed(request);
                })
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .retryOnConnectionFailure(true)
                .build();
    }
    
    /**
     * Obtener instancia singleton de Retrofit
     */
    public static Retrofit getRetrofit() {
        if (retrofit == null) {
            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .client(getOkHttpClient())
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }
    
    /**
     * Obtener instancia del servicio API
     */
    public static MovistarApiService getApiService() {
        if (apiService == null) {
            apiService = getRetrofit().create(MovistarApiService.class);
        }
        return apiService;
    }
    
    /**
     * Obtener URL base actual
     */
    public static String getBaseUrl() {
        return BASE_URL;
    }
    
    /**
     * Verificar si la URL es para emulador
     */
    public static boolean isEmulator() {
        return BASE_URL.contains("10.0.2.2");
    }
    
    /**
     * Verificar conexión con la API (para debugging)
     */
    public static void logConnectionInfo() {
        SecureLogger.d("=== CONFIGURACIÓN DE RED ===");
        SecureLogger.d("URL Base: " + BASE_URL);
        SecureLogger.d("Emulador: " + isEmulator());
        SecureLogger.d("Puerto: 3000");
        SecureLogger.d("Protocolo: HTTP");
        SecureLogger.d("================================");
    }
    
    /**
     * Obtener endpoints principales para testing
     */
    public static String getHealthEndpoint() {
        return BASE_URL + "health";
    }
    
    public static String getUserEndpoint(String numero) {
        return BASE_URL + "usuarios/" + numero;
    }
}
