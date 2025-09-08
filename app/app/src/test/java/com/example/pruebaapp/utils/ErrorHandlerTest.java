package com.example.pruebaapp.utils;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.junit.MockitoJUnitRunner;
import java.net.ConnectException;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;
import javax.net.ssl.SSLException;
import static org.junit.Assert.*;

/**
 * Tests unitarios para ErrorHandler
 */
@RunWith(MockitoJUnitRunner.class)
public class ErrorHandlerTest {
    
    @Test
    public void getErrorMessageByCode_withValidCodes_shouldReturnCorrectMessages() {
        // Test casos exitosos
        assertEquals("Solicitud inválida", ErrorHandler.getErrorMessageByCode(400));
        assertEquals("No autorizado", ErrorHandler.getErrorMessageByCode(401));
        assertEquals("Acceso denegado", ErrorHandler.getErrorMessageByCode(403));
        assertEquals("No encontrado", ErrorHandler.getErrorMessageByCode(404));
        assertEquals("Conflicto", ErrorHandler.getErrorMessageByCode(409));
        assertEquals("Datos inválidos", ErrorHandler.getErrorMessageByCode(422));
        assertEquals("Demasiadas solicitudes", ErrorHandler.getErrorMessageByCode(429));
        assertEquals("Error del servidor", ErrorHandler.getErrorMessageByCode(500));
        assertEquals("Servidor no disponible", ErrorHandler.getErrorMessageByCode(502));
        assertEquals("Servicio no disponible", ErrorHandler.getErrorMessageByCode(503));
    }
    
    @Test
    public void getErrorMessageByCode_withUnknownCode_shouldReturnUnknownError() {
        // Test código desconocido
        assertEquals("Error desconocido", ErrorHandler.getErrorMessageByCode(999));
    }
    
    @Test
    public void isRecoverableError_withTimeoutException_shouldReturnTrue() {
        // Test timeout exception
        SocketTimeoutException timeoutException = new SocketTimeoutException("Read timed out");
        assertTrue(ErrorHandler.isRecoverableError(timeoutException));
    }
    
    @Test
    public void isRecoverableError_withConnectException_shouldReturnTrue() {
        // Test connection exception
        ConnectException connectException = new ConnectException("Connection refused");
        assertTrue(ErrorHandler.isRecoverableError(connectException));
    }
    
    @Test
    public void isRecoverableError_withUnknownHostException_shouldReturnTrue() {
        // Test unknown host exception
        UnknownHostException unknownHostException = new UnknownHostException("Unknown host");
        assertTrue(ErrorHandler.isRecoverableError(unknownHostException));
    }
    
    @Test
    public void isRecoverableError_withSSLError_shouldReturnFalse() {
        // Test SSL exception (no recuperable)
        SSLException sslException = new SSLException("SSL handshake failed");
        assertFalse(ErrorHandler.isRecoverableError(sslException));
    }
    
    @Test
    public void isRecoverableError_withNullException_shouldReturnFalse() {
        // Test null exception
        assertFalse(ErrorHandler.isRecoverableError(null));
    }
    
    @Test
    public void getRetryDelaySeconds_withTimeoutException_shouldReturn3() {
        // Test timeout retry delay
        SocketTimeoutException timeoutException = new SocketTimeoutException("Read timed out");
        assertEquals(3, ErrorHandler.getRetryDelaySeconds(timeoutException));
    }
    
    @Test
    public void getRetryDelaySeconds_withServerError_shouldReturn10() {
        // Test server error retry delay
        RuntimeException serverError = new RuntimeException("500 Internal Server Error");
        assertEquals(10, ErrorHandler.getRetryDelaySeconds(serverError));
    }
    
    @Test
    public void getRetryDelaySeconds_withRateLimitError_shouldReturn30() {
        // Test rate limit retry delay
        RuntimeException rateLimitError = new RuntimeException("429 Too Many Requests");
        assertEquals(30, ErrorHandler.getRetryDelaySeconds(rateLimitError));
    }
    
    @Test
    public void getRetryDelaySeconds_withGenericError_shouldReturn5() {
        // Test generic error retry delay
        RuntimeException genericError = new RuntimeException("Generic error");
        assertEquals(5, ErrorHandler.getRetryDelaySeconds(genericError));
    }
    
    @Test
    public void getRetryDelaySeconds_withNullException_shouldReturn5() {
        // Test null exception retry delay
        assertEquals(5, ErrorHandler.getRetryDelaySeconds(null));
    }
}
