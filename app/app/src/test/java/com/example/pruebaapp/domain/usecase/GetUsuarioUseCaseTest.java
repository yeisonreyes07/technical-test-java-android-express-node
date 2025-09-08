package com.example.pruebaapp.domain.usecase;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.domain.repository.UsuarioRepository;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.Mock;
import org.mockito.junit.MockitoJUnitRunner;
import static org.junit.Assert.*;
import static org.mockito.Mockito.*;

/**
 * Tests unitarios para GetUsuarioUseCase
 */
@RunWith(MockitoJUnitRunner.class)
public class GetUsuarioUseCaseTest {
    
    @Mock
    private UsuarioRepository mockRepository;
    
    private GetUsuarioUseCase useCase;
    
    @Before
    public void setUp() {
        useCase = new GetUsuarioUseCase(mockRepository);
    }
    
    @Test
    public void execute_withValidId_shouldReturnRepositoryResult() {
        // Arrange
        int validId = 1;
        Usuario expectedUsuario = createTestUsuario();
        ApiResponse<Usuario> expectedResponse = new ApiResponse<>();
        expectedResponse.setSuccess(true);
        expectedResponse.setData(expectedUsuario);
        
        MutableLiveData<ApiResponse<Usuario>> mockLiveData = new MutableLiveData<>();
        mockLiveData.setValue(expectedResponse);
        
        when(mockRepository.getUsuario(validId)).thenReturn(mockLiveData);
        
        // Act
        LiveData<ApiResponse<Usuario>> result = useCase.execute(validId);
        
        // Assert
        assertNotNull(result);
        assertNotNull(result.getValue());
        assertTrue(result.getValue().isSuccess());
        assertEquals(expectedUsuario, result.getValue().getData());
        verify(mockRepository).getUsuario(validId);
    }
    
    @Test
    public void execute_withInvalidId_shouldReturnErrorResponse() {
        // Arrange
        int invalidId = 0;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = useCase.execute(invalidId);
        
        // Assert
        assertNotNull(result);
        assertNotNull(result.getValue());
        assertFalse(result.getValue().isSuccess());
        assertEquals("ID de usuario inválido", result.getValue().getMessage());
        verify(mockRepository, never()).getUsuario(anyInt());
    }
    
    @Test
    public void execute_withNegativeId_shouldReturnErrorResponse() {
        // Arrange
        int negativeId = -1;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = useCase.execute(negativeId);
        
        // Assert
        assertNotNull(result);
        assertNotNull(result.getValue());
        assertFalse(result.getValue().isSuccess());
        assertEquals("ID de usuario inválido", result.getValue().getMessage());
        verify(mockRepository, never()).getUsuario(anyInt());
    }
    
    @Test
    public void executeCompleto_withValidId_shouldReturnRepositoryResult() {
        // Arrange
        int validId = 1;
        Usuario expectedUsuario = createTestUsuario();
        ApiResponse<Usuario> expectedResponse = new ApiResponse<>();
        expectedResponse.setSuccess(true);
        expectedResponse.setData(expectedUsuario);
        
        MutableLiveData<ApiResponse<Usuario>> mockLiveData = new MutableLiveData<>();
        mockLiveData.setValue(expectedResponse);
        
        when(mockRepository.getUsuarioCompleto(validId)).thenReturn(mockLiveData);
        
        // Act
        LiveData<ApiResponse<Usuario>> result = useCase.executeCompleto(validId);
        
        // Assert
        assertNotNull(result);
        assertNotNull(result.getValue());
        assertTrue(result.getValue().isSuccess());
        assertEquals(expectedUsuario, result.getValue().getData());
        verify(mockRepository).getUsuarioCompleto(validId);
    }
    
    @Test
    public void executeCompleto_withInvalidId_shouldReturnErrorResponse() {
        // Arrange
        int invalidId = 0;
        
        // Act
        LiveData<ApiResponse<Usuario>> result = useCase.executeCompleto(invalidId);
        
        // Assert
        assertNotNull(result);
        assertNotNull(result.getValue());
        assertFalse(result.getValue().isSuccess());
        assertEquals("ID de usuario inválido", result.getValue().getMessage());
        verify(mockRepository, never()).getUsuarioCompleto(anyInt());
    }
    
    private Usuario createTestUsuario() {
        Usuario usuario = new Usuario();
        usuario.setId(1);
        usuario.setNombre("Juan Pérez");
        usuario.setMail("juan.perez@test.com");
        usuario.setActivo(true);
        return usuario;
    }
}
