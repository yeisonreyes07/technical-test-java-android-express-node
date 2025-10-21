const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Móvil Movistar',
      version: '1.0.0',
      description: `
        API REST para gestión de usuarios móviles Movistar y cupos de saldo/datos.
        
        ## Características principales:
        - Gestión de usuarios con números Movistar (0414 y 0424)
        - Sistema de cupos prepago y postpago
        - Historial de recargas y cupos vencidos
        - Validaciones estrictas de formato venezolano
        
        ## Formatos aceptados:
        - **Números 0414**: 04141234567 (7 dígitos después del prefijo)
        - **Números 0424**: 04241234567 (7 dígitos después del prefijo)
        
        ## Estados de cupos:
        - **Vigente**: Cupo activo y no vencido
        - **Próximo a vencer**: Vence en 7 días o menos
        - **Vencido**: Fecha de vencimiento pasada
        - **Sin vencimiento**: Cupos postpago
        - **Inactivo**: Cupo desactivado
      `,
      contact: {
        name: 'Soporte API',
        email: 'soporte@example.com',
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo',
      },
    ],
    tags: [
      {
        name: 'Health',
        description: 'Verificación del estado de la API',
      },
      {
        name: 'Usuarios',
        description: 'Gestión de usuarios móviles',
      },
      {
        name: 'Líneas',
        description: 'Gestión de líneas móviles (prepago y postpago)',
      },
      {
        name: 'Cupos',
        description: 'Gestión de cupos y recargas',
      },
      {
        name: 'Estadísticas',
        description: 'Estadísticas del sistema',
      },
    ],
    components: {
      schemas: {
        Usuario: {
          type: 'object',
          required: ['nombre', 'mail', 'numero_movil'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del usuario',
              example: 1,
            },
            nombre: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Nombre completo del usuario',
              example: 'Carlos Rodríguez',
            },
            mail: {
              type: 'string',
              format: 'email',
              description: 'Email del usuario',
              example: 'carlos.rodriguez@gmail.com',
            },
            numero_movil: {
              type: 'string',
              pattern: '^0(414|424)[0-9]{7}$',
              description: 'Número móvil Movistar (0414 o 0424 + 7 dígitos)',
              example: '04241234567',
            },
            operadora: {
              type: 'string',
              description: 'Operadora del número',
              example: 'Movistar',
              enum: ['Movistar'],
            },
            fecha_registro: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de registro del usuario',
              example: '2025-09-04T14:54:06.000Z',
            },
            ultima_conexion: {
              type: 'string',
              format: 'date-time',
              description: 'Última conexión del usuario',
              example: '2025-09-04T15:30:00.000Z',
            },
          },
        },
        Cupo: {
          type: 'object',
          required: ['numero_movil', 'saldo', 'datos', 'plataforma'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del cupo',
              example: 1,
            },
            numero_movil: {
              type: 'string',
              pattern: '^0(414|424)[0-9]{7}$',
              description: 'Número móvil asociado',
              example: '04241234567',
            },
            saldo: {
              type: 'number',
              format: 'decimal',
              minimum: 0,
              description: 'Saldo en bolívares',
              example: 15.5,
            },
            saldo_formateado: {
              type: 'string',
              description: 'Saldo formateado',
              example: 'Bs. 15.50',
            },
            datos: {
              type: 'number',
              format: 'decimal',
              minimum: 0,
              description: 'Cantidad de datos en MB',
              example: 1024,
            },
            datos_formateados: {
              type: 'string',
              description: 'Datos formateados',
              example: '1.00 GB',
            },
            plataforma: {
              type: 'string',
              enum: ['prepago', 'postpago'],
              description: 'Tipo de servicio',
              example: 'prepago',
            },
            fecha_recarga: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de la recarga',
              example: '2025-09-01T14:54:06.000Z',
            },
            fecha_vencimiento: {
              type: 'string',
              format: 'date',
              nullable: true,
              description: 'Fecha de vencimiento (solo prepago)',
              example: '2025-10-01',
            },
            estado: {
              type: 'string',
              enum: [
                'Vigente',
                'Próximo a vencer',
                'Vencido',
                'Sin vencimiento',
                'Inactivo',
              ],
              description: 'Estado actual del cupo',
              example: 'Vigente',
            },
            dias_para_vencer: {
              type: 'integer',
              nullable: true,
              description: 'Días restantes para vencer (null si no aplica)',
              example: 27,
            },
            activo: {
              type: 'boolean',
              description: 'Si el cupo está activo',
              example: true,
            },
            observaciones: {
              type: 'string',
              nullable: true,
              description: 'Observaciones adicionales',
              example: 'Recarga mensual',
            },
          },
        },
        LineaMovil: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único de la línea',
              example: 1,
            },
            numero_movil: {
              type: 'string',
              pattern: '^0(414|424)[0-9]{7}$',
              description: 'Número móvil Movistar',
              example: '04241234567',
            },
            plataforma: {
              type: 'string',
              enum: ['prepago', 'postpago'],
              description: 'Tipo de plataforma',
              example: 'prepago',
            },
            activa: {
              type: 'boolean',
              description: 'Si la línea está activa',
              example: true,
            },
            fecha_activacion: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de activación de la línea',
              example: '2024-02-01T09:15:00.000Z',
            },
          },
        },
        LineaConCupo: {
          allOf: [
            { $ref: '#/components/schemas/LineaMovil' },
            {
              type: 'object',
              properties: {
                cupo: {
                  allOf: [
                    { $ref: '#/components/schemas/Cupo' },
                    { nullable: true },
                  ],
                  description: 'Cupo activo de la línea',
                },
              },
            },
          ],
        },
        UsuarioConLineas: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del usuario',
              example: 1,
            },
            nombre: {
              type: 'string',
              description: 'Nombre completo del usuario',
              example: 'Carlos Rodríguez',
            },
            mail: {
              type: 'string',
              format: 'email',
              description: 'Email del usuario',
              example: 'carlos.rodriguez@gmail.com',
            },
            lineas: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/LineaConCupo',
              },
              description: 'Líneas móviles del usuario',
            },
          },
        },
        UsuarioCompleto: {
          type: 'object',
          properties: {
            usuario: {
              $ref: '#/components/schemas/Usuario',
            },
            cupo_activo: {
              allOf: [
                { $ref: '#/components/schemas/Cupo' },
                { nullable: true },
              ],
            },
          },
        },
        NuevoUsuario: {
          type: 'object',
          required: ['nombre', 'mail', 'numero_movil'],
          properties: {
            nombre: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              description: 'Nombre completo del usuario',
              example: 'María García',
            },
            mail: {
              type: 'string',
              format: 'email',
              description: 'Email del usuario',
              example: 'maria.garcia@gmail.com',
            },
            numero_movil: {
              type: 'string',
              pattern: '^0(414|424)[0-9]{7}$',
              description: 'Número móvil Movistar',
              example: '04141234567',
            },
          },
        },
        NuevaRecarga: {
          type: 'object',
          required: ['saldo', 'datos', 'plataforma'],
          properties: {
            saldo: {
              type: 'number',
              format: 'decimal',
              minimum: 0,
              description: 'Monto del saldo a recargar',
              example: 25.5,
            },
            datos: {
              type: 'number',
              format: 'decimal',
              minimum: 0,
              description: 'Cantidad de datos en MB',
              example: 2048,
            },
            plataforma: {
              type: 'string',
              enum: ['prepago', 'postpago'],
              description: 'Tipo de servicio',
              example: 'prepago',
            },
            observaciones: {
              type: 'string',
              description: 'Observaciones opcionales',
              example: 'Recarga mensual',
            },
          },
        },
        Historial: {
          type: 'object',
          properties: {
            historial: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Cupo',
              },
            },
            total: {
              type: 'integer',
              description: 'Total de cupos',
              example: 4,
            },
            pagina_actual: {
              type: 'integer',
              description: 'Página actual',
              example: 1,
            },
            total_paginas: {
              type: 'integer',
              description: 'Total de páginas',
              example: 1,
            },
          },
        },
        Estadisticas: {
          type: 'object',
          properties: {
            usuarios: {
              type: 'object',
              properties: {
                total: {
                  type: 'integer',
                  example: 7,
                },
                por_operadora: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      operadora: {
                        type: 'string',
                        example: 'Movistar',
                      },
                      total: {
                        type: 'integer',
                        example: 7,
                      },
                    },
                  },
                },
              },
            },
            cupos: {
              type: 'object',
              properties: {
                estadisticas_por_plataforma: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      plataforma: {
                        type: 'string',
                        example: 'prepago',
                      },
                      total_cupos: {
                        type: 'integer',
                        example: 8,
                      },
                      saldo_total: {
                        type: 'number',
                        example: 129.8,
                      },
                      promedio_datos: {
                        type: 'number',
                        example: 1376.0,
                      },
                      cupos_activos: {
                        type: 'integer',
                        example: 5,
                      },
                    },
                  },
                },
                proximos_a_vencer: {
                  type: 'integer',
                  example: 2,
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error en la operación',
            },
            errors: {
              type: 'array',
              items: {
                type: 'string',
              },
              example: ['Detalle específico del error'],
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Operación exitosa',
            },
            data: {
              type: 'object',
              description: 'Datos de respuesta',
            },
          },
        },
        Health: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'API Móvil funcionando correctamente',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2025-10-21T17:30:00.000Z',
            },
            version: {
              type: 'string',
              example: '1.0.0',
            },
            environment: {
              type: 'string',
              example: 'development',
            },
            database: {
              type: 'string',
              example: 'connected',
            },
            endpoints: {
              type: 'object',
              description: 'Lista de endpoints disponibles',
            },
            features: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Características disponibles',
              example: [
                'Soporte para líneas prepago y postpago',
                'Gestión de cupos por línea',
                'Recargas automáticas',
                'Cache inteligente',
                'Logs detallados',
              ],
            },
          },
        },
      },
      responses: {
        BadRequest: {
          description: 'Solicitud incorrecta',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
        NotFound: {
          description: 'Recurso no encontrado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
        Conflict: {
          description: 'Conflicto - recurso ya existe',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
        InternalServerError: {
          description: 'Error interno del servidor',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
            },
          },
        },
      },
    },
  },
  apis: ['./routes/mobile-api.js', './swagger/endpoints/*.js'],
};

const specs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  specs,
};
