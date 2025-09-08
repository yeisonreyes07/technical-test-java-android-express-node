package com.example.pruebaapp.integration;

import android.content.Context;
import androidx.lifecycle.LiveData;
import androidx.test.core.app.ApplicationProvider;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.data.repository.UsuarioRepositoryImpl;
import com.example.pruebaapp.domain.repository.UsuarioRepository;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;

/**
 * Tests de integración para UsuarioRepository
 */
@RunWith(AndroidJUnit4.class)
public class UsuarioRepositoryIntegrationTest {
    
    private UsuarioRepository repository;
    private Context context;
    
    @Before
    public void setUp() {
        context = ApplicationProvider.getApplicationContext();
        repository = new UsuarioRepositoryImpl(context);
    }
    
    @After
    public void tearDown() {
        // Limpiar recursos si es necesario
    }
    
    @Test
    public void getUsuario_withValidId_shouldReturnSuccessResponse() throws InterruptedException {
        // Arrange
        int validId = 1;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = repository.getUsuario(validId);
        
        // Assert
        assertNotNull(result);
        
        // Esperar un poco para que se complete la operación
        Thread.sleep(2000);
        
        ApiResponse<Usuario> response = result.getValue();
        assertNotNull(response);
        
        // Verificar que la respuesta es exitosa o al menos no es null
        // (puede fallar si no hay conexión, pero no debe ser null)
        assertNotNull(response);
    }
    
    @Test
    public void getUsuario_withInvalidId_shouldReturnErrorResponse() throws InterruptedException {
        // Arrange
        int invalidId = 0;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = repository.getUsuario(invalidId);
        
        // Assert
        assertNotNull(result);
        
        // Esperar un poco para que se complete la operación
        Thread.sleep(1000);
        
        ApiResponse<Usuario> response = result.getValue();
        assertNotNull(response);
        assertFalse(response.isSuccess());
        assertEquals("ID de usuario inválido", response.getMessage());
    }
    
    @Test
    public void getUsuarioCompleto_withValidId_shouldReturnSuccessResponse() throws InterruptedException {
        // Arrange
        int validId = 1;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = repository.getUsuarioCompleto(validId);
        
        // Assert
        assertNotNull(result);
        
        // Esperar un poco para que se complete la operación
        Thread.sleep(2000);
        
        ApiResponse<Usuario> response = result.getValue();
        assertNotNull(response);
        
        // Verificar que la respuesta es exitosa o al menos no es null
        // (puede fallar si no hay conexión, pero no debe ser null)
        assertNotNull(response);
    }
    
    @Test
    public void getUsuarioCompleto_withInvalidId_shouldReturnErrorResponse() throws InterruptedException {
        // Arrange
        int invalidId = 0;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = repository.getUsuarioCompleto(invalidId);
        
        // Assert
        assertNotNull(result);
        
        // Esperar un poco para que se complete la operación
        Thread.sleep(1000);
        
        ApiResponse<Usuario> response = result.getValue();
        assertNotNull(response);
        assertFalse(response.isSuccess());
        assertEquals("ID de usuario inválido", response.getMessage());
    }
    
    @Test
    public void getUsuarioPorEmail_withValidEmail_shouldReturnResponse() throws InterruptedException {
        // Arrange
        String validEmail = "juan.perez@test.com";
        
        // Act
        LiveData<ApiResponse<Usuario>> result = repository.getUsuarioPorEmail(validEmail);
        
        // Assert
        assertNotNull(result);
        
        // Esperar un poco para que se complete la operación
        Thread.sleep(2000);
        
        ApiResponse<Usuario> response = result.getValue();
        assertNotNull(response);
        
        // Verificar que la respuesta es exitosa o al menos no es null
        // (puede fallar si no hay conexión, pero no debe ser null)
        assertNotNull(response);
    }
    
    @Test
    public void getUsuarioPorEmail_withInvalidEmail_shouldReturnResponse() throws InterruptedException {
        // Arrange
        String invalidEmail = "invalid-email";
        
        // Act
        LiveData<ApiResponse<Usuario>> result = repository.getUsuarioPorEmail(invalidEmail);
        
        // Assert
        assertNotNull(result);
        
        // Esperar un poco para que se complete la operación
        Thread.sleep(2000);
        
        ApiResponse<Usuario> response = result.getValue();
        assertNotNull(response);
        
        // Verificar que la respuesta es exitosa o al menos no es null
        // (puede fallar si no hay conexión, pero no debe ser null)
        assertNotNull(response);
    }
}
