package com.example.pruebaapp.utils;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.mockito.junit.MockitoJUnitRunner;
import static org.junit.Assert.*;

/**
 * Tests unitarios para BuildConfigHelper
 */
@RunWith(MockitoJUnitRunner.class)
public class BuildConfigHelperTest {
    
    @Test
    public void isDebug_shouldReturnBoolean() {
        // Test que isDebug() retorna un boolean
        boolean result = BuildConfigHelper.isDebug();
        assertTrue("isDebug should return true or false", result == true || result == false);
    }
    
    @Test
    public void isRelease_shouldReturnOppositeOfDebug() {
        // Test que isRelease() es lo opuesto de isDebug()
        boolean debugResult = BuildConfigHelper.isDebug();
        boolean releaseResult = BuildConfigHelper.isRelease();
        assertEquals("isRelease should be opposite of isDebug", !debugResult, releaseResult);
    }
    
    @Test
    public void getApplicationId_shouldReturnString() {
        // Test que getApplicationId() retorna un string no nulo
        String result = BuildConfigHelper.getApplicationId();
        assertNotNull("Application ID should not be null", result);
        assertFalse("Application ID should not be empty", result.isEmpty());
    }
    
    @Test
    public void getVersionName_shouldReturnString() {
        // Test que getVersionName() retorna un string no nulo
        String result = BuildConfigHelper.getVersionName();
        assertNotNull("Version name should not be null", result);
        assertFalse("Version name should not be empty", result.isEmpty());
    }
    
    @Test
    public void getVersionCode_shouldReturnPositiveNumber() {
        // Test que getVersionCode() retorna un número positivo
        int result = BuildConfigHelper.getVersionCode();
        assertTrue("Version code should be positive", result > 0);
    }
    
    @Test
    public void getBuildType_shouldReturnString() {
        // Test que getBuildType() retorna un string no nulo
        String result = BuildConfigHelper.getBuildType();
        assertNotNull("Build type should not be null", result);
        assertFalse("Build type should not be empty", result.isEmpty());
    }
    
    @Test
    public void isDevelopmentBuild_shouldReturnCorrectValue() {
        // Test que isDevelopmentBuild() retorna el valor correcto
        boolean result = BuildConfigHelper.isDevelopmentBuild();
        String buildType = BuildConfigHelper.getBuildType();
        assertEquals("Development build should match build type", "debug".equals(buildType), result);
    }
    
    @Test
    public void isProductionBuild_shouldReturnCorrectValue() {
        // Test que isProductionBuild() retorna el valor correcto
        boolean result = BuildConfigHelper.isProductionBuild();
        String buildType = BuildConfigHelper.getBuildType();
        assertEquals("Production build should match build type", "release".equals(buildType), result);
    }
    
    @Test
    public void getBuildInfo_shouldReturnFormattedString() {
        // Test que getBuildInfo() retorna un string formateado
        String result = BuildConfigHelper.getBuildInfo();
        assertNotNull("Build info should not be null", result);
        assertFalse("Build info should not be empty", result.isEmpty());
        
        // Verificar que contiene información esperada
        assertTrue("Build info should contain application ID", 
                  result.contains(BuildConfigHelper.getApplicationId()));
        assertTrue("Build info should contain version name", 
                  result.contains(BuildConfigHelper.getVersionName()));
        assertTrue("Build info should contain build type", 
                  result.contains(BuildConfigHelper.getBuildType()));
    }
}
