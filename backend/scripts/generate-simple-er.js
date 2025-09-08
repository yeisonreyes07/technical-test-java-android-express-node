#!/usr/bin/env node

/**
 * Generador de Diagrama ER Simplificado
 * Crea un diagrama ER más limpio y enfocado en las relaciones principales
 */

const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

// Configuración de la base de datos
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rootpassword",
  database: process.env.DB_NAME || "express_app",
};

// Colores para la consola
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, "green");
}

function logError(message) {
  log(`❌ ${message}`, "red");
}

/**
 * Genera un diagrama ER simplificado
 */
function generateSimpleERDiagram() {
  return `erDiagram
    USERS {
        int id PK
        varchar fullName
        varchar email UK
        varchar password
        varchar resetToken
        datetime resetTokenExpiry
        timestamp createdAt
        timestamp updatedAt
    }
    
    SESSIONS {
        varchar sid PK
        datetime expires
        text data
        timestamp createdAt
        timestamp updatedAt
    }
    
    USUARIOS_MOVIL {
        int id PK
        varchar nombre
        varchar mail UK
        varchar numero_movil UK
        timestamp fecha_registro
        boolean activo
        timestamp ultima_conexion
        timestamp createdAt
        timestamp updatedAt
    }
    
    CUPOS {
        int id PK
        varchar numero_movil FK
        decimal saldo
        decimal datos
        enum plataforma
        timestamp fecha_recarga
        date fecha_vencimiento
        boolean activo
        text observaciones
        timestamp createdAt
        timestamp updatedAt
    }

    %% Relaciones principales
    USUARIOS_MOVIL ||--o{ CUPOS : "tiene"
`;
}

/**
 * Función principal
 */
async function main() {
  log(
    `${colors.bright}${colors.blue}🗄️ Generador de Diagrama ER Simplificado${colors.reset}`
  );
  log(
    `${colors.cyan}============================================${colors.reset}\n`
  );

  try {
    // Generar diagrama simplificado
    log("Generando diagrama ER simplificado...");
    const erDiagram = generateSimpleERDiagram();

    // Guardar diagrama en archivo
    const outputPath = path.join(__dirname, "..", "DATABASE-ER-SIMPLE.md");
    const content = `# 🗄️ Diagrama ER Simplificado - API Movistar

> **Generado el**: ${new Date().toLocaleString()}
> **Tipo**: Diagrama simplificado para documentación

## Diagrama Entidad-Relación Simplificado

\`\`\`mermaid
${erDiagram}
\`\`\`

## 📋 Descripción de Entidades

### 🔐 **USERS** (Usuarios Web)
- **Propósito**: Gestión de usuarios administrativos del sistema
- **Campos clave**: id (PK), email (UK), password, resetToken

### 🔑 **SESSIONS** (Sesiones)
- **Propósito**: Gestión de sesiones de usuario web
- **Campos clave**: sid (PK), expires, data

### 📱 **USUARIOS_MOVIL** (Usuarios Móviles)
- **Propósito**: Gestión de usuarios de la aplicación móvil
- **Campos clave**: id (PK), numero_movil (UK), mail (UK), activo

### 💰 **CUPOS** (Cupos/Recargas)
- **Propósito**: Gestión de saldo y datos de los usuarios móviles
- **Campos clave**: id (PK), numero_movil (FK), saldo, datos, plataforma

## 🔗 Relaciones

### **USUARIOS_MOVIL → CUPOS** (1:N)
- **Tipo**: Uno a Muchos
- **Descripción**: Un usuario móvil puede tener múltiples cupos
- **Clave foránea**: cupos.numero_movil → usuarios_movil.numero_movil

## 🎯 Casos de Uso Principales

- **Registro de usuarios móviles**
- **Gestión de recargas (prepago)**
- **Gestión de planes (postpago)**
- **Consulta de saldo y datos**
- **Historial de cupos**
- **Alertas de vencimiento**

## 💡 Notas

- Este diagrama muestra solo las relaciones principales
- Para un diagrama completo con todos los campos, usa: \`npm run generate:er\`
- Los campos de auditoría (createdAt, updatedAt) están incluidos pero no se muestran en las relaciones
`;

    fs.writeFileSync(outputPath, content, "utf8");
    logSuccess(`Diagrama ER simplificado guardado en: ${outputPath}`);

    log(
      `\n${colors.green}🎉 Diagrama ER simplificado generado exitosamente!${colors.reset}`
    );
    log(`\n💡 Este diagrama es ideal para:`);
    log(`   - Documentación técnica`);
    log(`   - Presentaciones`);
    log(`   - Explicaciones rápidas`);
    log(`   - README del proyecto`);
  } catch (error) {
    logError(`Error: ${error.message}`);
    process.exit(1);
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = {
  generateSimpleERDiagram,
};
