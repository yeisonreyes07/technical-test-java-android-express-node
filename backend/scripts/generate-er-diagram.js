#!/usr/bin/env node

/**
 * Generador de Diagrama ER desde la Base de Datos
 * Analiza la estructura de la base de datos y genera un diagrama ER en formato Mermaid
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
 * Obtiene información de las tablas de la base de datos
 */
async function getTablesInfo(connection) {
  try {
    const [tables] = await connection.execute(`
      SELECT 
        TABLE_NAME,
        TABLE_COMMENT
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = '${dbConfig.database}'
      AND TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `);

    return tables;
  } catch (error) {
    throw new Error(`Error obteniendo información de tablas: ${error.message}`);
  }
}

/**
 * Obtiene información de las columnas de una tabla
 */
async function getColumnsInfo(connection, tableName) {
  try {
    const [columns] = await connection.execute(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE,
        COLUMN_DEFAULT,
        COLUMN_KEY,
        EXTRA,
        COLUMN_COMMENT
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = '${dbConfig.database}'
      AND TABLE_NAME = '${tableName}'
      ORDER BY ORDINAL_POSITION
    `);

    return columns;
  } catch (error) {
    throw new Error(
      `Error obteniendo columnas de ${tableName}: ${error.message}`
    );
  }
}

/**
 * Obtiene información de las relaciones (claves foráneas)
 */
async function getRelationsInfo(connection) {
  try {
    const [relations] = await connection.execute(`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME,
        CONSTRAINT_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE TABLE_SCHEMA = '${dbConfig.database}'
      AND REFERENCED_TABLE_NAME IS NOT NULL
      ORDER BY TABLE_NAME, COLUMN_NAME
    `);

    return relations;
  } catch (error) {
    throw new Error(`Error obteniendo relaciones: ${error.message}`);
  }
}

/**
 * Convierte tipo de datos MySQL a formato legible
 */
function formatDataType(dataType, isNullable, columnDefault) {
  let type = dataType.toUpperCase();

  // Mapear tipos comunes
  const typeMap = {
    VARCHAR: "varchar",
    CHAR: "char",
    TEXT: "text",
    LONGTEXT: "text",
    INT: "int",
    BIGINT: "bigint",
    DECIMAL: "decimal",
    FLOAT: "float",
    DOUBLE: "double",
    BOOLEAN: "boolean",
    TINYINT: "boolean",
    DATETIME: "datetime",
    TIMESTAMP: "timestamp",
    DATE: "date",
    TIME: "time",
    ENUM: "enum",
    JSON: "json",
  };

  type = typeMap[type] || type.toLowerCase();

  // No agregar ? para campos nullable en Mermaid ER
  // Mermaid ER no soporta esa sintaxis
  return type;
}

/**
 * Genera el diagrama ER en formato Mermaid
 */
function generateERDiagram(tables, columnsInfo, relations) {
  let mermaid = `erDiagram\n`;

  // Generar entidades
  for (const table of tables) {
    const tableName = table.TABLE_NAME.toUpperCase();

    mermaid += `    ${tableName} {\n`;

    const columns = columnsInfo[table.TABLE_NAME] || [];
    for (const column of columns) {
      const dataType = formatDataType(
        column.DATA_TYPE,
        column.IS_NULLABLE,
        column.COLUMN_DEFAULT
      );

      // Determinar el tipo de clave
      let key = "";
      if (column.COLUMN_KEY === "PRI") {
        key = " PK";
      } else if (column.COLUMN_KEY === "UNI") {
        key = " UK";
      } else if (column.COLUMN_KEY === "MUL") {
        // Solo marcar como FK si es una clave foránea real
        const isForeignKey = relations.some(
          (rel) =>
            rel.TABLE_NAME === table.TABLE_NAME &&
            rel.COLUMN_NAME === column.COLUMN_NAME
        );
        if (isForeignKey) {
          key = " FK";
        }
      }

      mermaid += `        ${dataType} ${column.COLUMN_NAME}${key}\n`;
    }

    mermaid += `    }\n\n`;
  }

  // Generar relaciones (evitar duplicados)
  const processedRelations = new Set();
  for (const relation of relations) {
    const fromTable = relation.TABLE_NAME.toUpperCase();
    const toTable = relation.REFERENCED_TABLE_NAME.toUpperCase();
    const relationKey = `${fromTable}-${toTable}`;

    // Evitar relaciones duplicadas
    if (!processedRelations.has(relationKey)) {
      processedRelations.add(relationKey);

      // Determinar cardinalidad (simplificado)
      const cardinality = "||--o{"; // Uno a muchos por defecto

      mermaid += `    ${fromTable} ${cardinality} ${toTable} : "${relation.CONSTRAINT_NAME}"\n`;
    }
  }

  return mermaid;
}

/**
 * Función principal
 */
async function main() {
  log(
    `${colors.bright}${colors.blue}🗄️ Generador de Diagrama ER${colors.reset}`
  );
  log(`${colors.cyan}================================${colors.reset}\n`);

  let connection;

  try {
    // Conectar a la base de datos
    log("Conectando a la base de datos...");
    connection = await mysql.createConnection(dbConfig);
    logSuccess("Conexión establecida");

    // Obtener información de tablas
    log("Obteniendo información de tablas...");
    const tables = await getTablesInfo(connection);
    logSuccess(`${tables.length} tablas encontradas`);

    // Obtener información de columnas para cada tabla
    log("Obteniendo información de columnas...");
    const columnsInfo = {};
    for (const table of tables) {
      columnsInfo[table.TABLE_NAME] = await getColumnsInfo(
        connection,
        table.TABLE_NAME
      );
    }
    logSuccess("Información de columnas obtenida");

    // Obtener información de relaciones
    log("Obteniendo información de relaciones...");
    const relations = await getRelationsInfo(connection);
    logSuccess(`${relations.length} relaciones encontradas`);

    // Generar diagrama ER
    log("Generando diagrama ER...");
    const erDiagram = generateERDiagram(tables, columnsInfo, relations);

    // Guardar diagrama en archivo
    const outputPath = path.join(__dirname, "..", "DATABASE-ER-GENERATED.md");
    const content = `# 🗄️ Diagrama ER Generado Automáticamente

> **Generado el**: ${new Date().toLocaleString()}
> **Base de datos**: ${dbConfig.database}

## Diagrama Entidad-Relación

\`\`\`mermaid
${erDiagram}
\`\`\`

## 📊 Resumen

- **Tablas**: ${tables.length}
- **Relaciones**: ${relations.length}
- **Total columnas**: ${Object.values(columnsInfo).reduce(
      (sum, cols) => sum + cols.length,
      0
    )}

## 🔍 Detalles de Tablas

${tables
  .map((table) => {
    const columns = columnsInfo[table.TABLE_NAME] || [];
    return `### ${table.TABLE_NAME.toUpperCase()}
- **Comentario**: ${table.TABLE_COMMENT || "Sin comentario"}
- **Columnas**: ${columns.length}
- **Claves primarias**: ${columns.filter((c) => c.COLUMN_KEY === "PRI").length}
- **Claves foráneas**: ${columns.filter((c) => c.COLUMN_KEY === "MUL").length}`;
  })
  .join("\n\n")}
`;

    fs.writeFileSync(outputPath, content, "utf8");
    logSuccess(`Diagrama ER guardado en: ${outputPath}`);

    // Mostrar resumen
    log(`\n${colors.bright}📋 Resumen:${colors.reset}`);
    log(`   Tablas: ${tables.length}`);
    log(`   Relaciones: ${relations.length}`);
    log(
      `   Total columnas: ${Object.values(columnsInfo).reduce(
        (sum, cols) => sum + cols.length,
        0
      )}`
    );

    log(
      `\n${colors.green}🎉 Diagrama ER generado exitosamente!${colors.reset}`
    );
    log(`\n💡 Puedes visualizar el diagrama en:`);
    log(`   - GitHub: El archivo se renderizará automáticamente`);
    log(`   - VS Code: Con la extensión Mermaid Preview`);
    log(`   - Online: https://mermaid.live/`);
  } catch (error) {
    logError(`Error: ${error.message}`);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = {
  getTablesInfo,
  getColumnsInfo,
  getRelationsInfo,
  generateERDiagram,
};
