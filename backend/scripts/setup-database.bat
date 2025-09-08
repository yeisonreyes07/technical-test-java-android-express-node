@echo off
REM =====================================================
REM Script de configuración de base de datos para Windows
REM =====================================================

echo.
echo 🚀 Configuración de Base de Datos - API Movistar
echo ================================================
echo.

REM Verificar si Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: Node.js no está instalado o no está en el PATH
    echo 💡 Instala Node.js desde: https://nodejs.org/
    pause
    exit /b 1
)

REM Verificar si npm está instalado
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: npm no está instalado
    pause
    exit /b 1
)

REM Verificar si las dependencias están instaladas
if not exist "node_modules" (
    echo 📦 Instalando dependencias...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Error al instalar dependencias
        pause
        exit /b 1
    )
)

REM Verificar si existe el archivo .env
if not exist ".env" (
    if exist ".env-example" (
        echo 📝 Creando archivo .env desde .env-example...
        copy ".env-example" ".env"
        echo ⚠️  Recuerda configurar las variables de entorno en .env
    ) else (
        echo ⚠️  No se encontró .env-example, asegúrate de tener configurado .env
    )
)

REM Ejecutar el script de configuración
echo.
echo 🔧 Iniciando configuración de base de datos...
echo.

node scripts/setup-database.js

if %errorlevel% equ 0 (
    echo.
    echo ✅ Configuración completada exitosamente
    echo.
    echo 📋 Próximos pasos:
    echo    1. Inicia la aplicación: npm start
    echo    2. Visita la documentación: http://localhost:3000/api-docs
    echo    3. Prueba el health check: http://localhost:3000/api/mobile/health
    echo.
) else (
    echo.
    echo ❌ Error durante la configuración
    echo.
)

pause
