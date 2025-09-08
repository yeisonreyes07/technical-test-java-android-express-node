#!/bin/bash

# =====================================================
# Script de configuración de base de datos para Linux/macOS
# =====================================================

# Colores para la consola
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "\n${BLUE}🚀 Configuración de Base de Datos - API Movistar${NC}"
echo -e "${CYAN}================================================${NC}\n"

# Función para mostrar errores
show_error() {
    echo -e "${RED}❌ Error: $1${NC}"
}

# Función para mostrar advertencias
show_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Función para mostrar éxito
show_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    show_error "Node.js no está instalado o no está en el PATH"
    echo -e "${YELLOW}💡 Instala Node.js desde: https://nodejs.org/${NC}"
    exit 1
fi

# Verificar si npm está instalado
if ! command -v npm &> /dev/null; then
    show_error "npm no está instalado"
    exit 1
fi

# Mostrar versiones
echo -e "${CYAN}📋 Versiones detectadas:${NC}"
echo -e "   Node.js: $(node --version)"
echo -e "   npm: $(npm --version)"
echo ""

# Verificar si las dependencias están instaladas
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Instalando dependencias...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        show_error "Error al instalar dependencias"
        exit 1
    fi
    show_success "Dependencias instaladas correctamente"
fi

# Verificar si existe el archivo .env
if [ ! -f ".env" ]; then
    if [ -f ".env-example" ]; then
        echo -e "${YELLOW}📝 Creando archivo .env desde .env-example...${NC}"
        cp ".env-example" ".env"
        show_warning "Recuerda configurar las variables de entorno en .env"
    else
        show_warning "No se encontró .env-example, asegúrate de tener configurado .env"
    fi
fi

# Hacer el script ejecutable
chmod +x scripts/setup-database.js

# Ejecutar el script de configuración
echo -e "\n${CYAN}🔧 Iniciando configuración de base de datos...${NC}\n"

node scripts/setup-database.js

if [ $? -eq 0 ]; then
    echo -e "\n${GREEN}✅ Configuración completada exitosamente${NC}"
    echo -e "\n${CYAN}📋 Próximos pasos:${NC}"
    echo -e "   1. Inicia la aplicación: ${YELLOW}npm start${NC}"
    echo -e "   2. Visita la documentación: ${YELLOW}http://localhost:3000/api-docs${NC}"
    echo -e "   3. Prueba el health check: ${YELLOW}http://localhost:3000/api/mobile/health${NC}"
    echo ""
else
    echo -e "\n${RED}❌ Error durante la configuración${NC}"
    exit 1
fi
