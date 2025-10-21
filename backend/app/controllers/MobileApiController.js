const { UsuarioMovil, LineaMovil, Cupo } = require('../models');
const { Op } = require('sequelize');
const errorHandler = require('../helpers/errorHandler');
const logger = require('../helpers/logger');
const cacheService = require('../helpers/cache');

class MobileApiController {
  static async obtenerUsuario(req, res) {
    const startTime = Date.now();
    const { id } = req.params;

    try {
      logger.info('Obteniendo usuario', { userId: id, ip: req.ip });

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({
          success: false,
          message: 'ID de usuario debe ser un número válido',
        });
      }

      const cacheKey = cacheService.cache.generateKey('user', {
        id,
        include: 'lineas',
      });

      const cachedData = await cacheService.getOrSet(
        cacheKey,
        async () => {
          const usuario = await UsuarioMovil.findByPk(id, {
            attributes: ['id', 'nombre', 'mail'],
            include: [
              {
                model: LineaMovil,
                as: 'lineas',
                where: { activa: true },
                required: false,
                attributes: [
                  'id',
                  'numero_movil',
                  'plataforma',
                  'activa',
                  'fecha_activacion',
                ],
                include: [
                  {
                    model: Cupo,
                    as: 'cupos',
                    required: false,
                    attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
                    where: { activo: true },
                    order: [['fecha_actualizacion', 'DESC']],
                    limit: 1,
                  },
                ],
              },
            ],
          });

          if (!usuario) {
            throw new Error('Usuario no encontrado');
          }

          return {
            id: usuario.id,
            nombre: usuario.nombre,
            mail: usuario.mail,
            lineas: usuario.lineas.map(linea => ({
              id: linea.id,
              numero_movil: linea.numero_movil,
              plataforma: linea.plataforma,
              activa: linea.activa,
              fecha_activacion: linea.fecha_activacion,
              cupo:
                linea.cupos && linea.cupos.length > 0
                  ? linea.cupos[0]
                  : null && linea.cupos && linea.cupos.length > 0
                    ? linea.cupos[0]
                    : null.length > 0
                      ? {
                          id:
                            linea.cupos && linea.cupos.length > 0
                              ? linea.cupos[0]
                              : null[0].id,
                          saldo: parseFloat(
                            linea.cupos && linea.cupos.length > 0
                              ? linea.cupos[0]
                              : null[0].saldo
                          ),
                          datos: parseFloat(
                            linea.cupos && linea.cupos.length > 0
                              ? linea.cupos[0]
                              : null[0].datos
                          ),
                          fecha_actualizacion:
                            linea.cupos && linea.cupos.length > 0
                              ? linea.cupos[0]
                              : null[0].fecha_actualizacion,
                        }
                      : null,
            })),
          };
        },
        5 * 60 * 1000 // 5 minutos de caché
      );

      const responseTime = Date.now() - startTime;
      logger.info('Usuario obtenido exitosamente', {
        userId: id,
        responseTime: `${responseTime}ms`,
        fromCache: !!cacheService.cache.get(cacheKey),
      });

      res.json({
        success: true,
        data: cachedData,
        meta: {
          responseTime: `${responseTime}ms`,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      const responseTime = Date.now() - startTime;
      logger.logApiError(error, req, {
        userId: id,
        responseTime: `${responseTime}ms`,
      });

      errorHandler.handleError(error, req, res);
    }
  }

  static async obtenerLineas(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'ID de usuario es requerido',
        });
      }

      const lineas = await LineaMovil.findAll({
        where: { usuario_id: id, activa: true },
        attributes: [
          'id',
          'numero_movil',
          'plataforma',
          'activa',
          'fecha_activacion',
        ],
        include: [
          {
            model: Cupo,
            as: 'cupos',
            required: false,
            attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
          },
        ],
        order: [['plataforma', 'ASC']],
      });

      res.json({
        success: true,
        data: lineas.map(linea => ({
          id: linea.id,
          numero_movil: linea.numero_movil,
          plataforma: linea.plataforma,
          activa: linea.activa,
          fecha_activacion: linea.fecha_activacion,
          cupo:
            linea.cupos && linea.cupos.length > 0
              ? linea.cupos[0]
              : null
                ? {
                    id:
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.id,
                    saldo: parseFloat(
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.saldo
                    ),
                    datos: parseFloat(
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.datos
                    ),
                    fecha_actualizacion:
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.fecha_actualizacion,
                  }
                : null,
        })),
      });
    } catch (error) {
      console.error('Error obteniendo líneas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  static async registrarUsuario(req, res) {
    try {
      const {
        nombre,
        mail,
        numero_movil, // Para compatibilidad
        numero_prepago,
        numero_postpago,
      } = req.body;

      if (!nombre || !mail) {
        return res.status(400).json({
          success: false,
          message: 'Nombre y email son requeridos',
        });
      }

      if (!numero_movil && !numero_prepago && !numero_postpago) {
        return res.status(400).json({
          success: false,
          message:
            'Debe proporcionar al menos un número de línea (número_movil, numero_prepago o numero_postpago)',
        });
      }

      const datosUsuario = {
        nombre,
        mail,
        numero_movil, // Para compatibilidad con registros legacy
        numero_prepago,
        numero_postpago,
      };

      const usuario = await UsuarioMovil.create(datosUsuario);

      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
          id: usuario.id,
          nombre: usuario.nombre,
          mail: usuario.mail,
          numero_movil: usuario.numero_movil,
          numero_prepago: usuario.numero_prepago,
          numero_postpago: usuario.numero_postpago,
          operadora_prepago: usuario.getOperadoraPrepago(),
          operadora_postpago: usuario.getOperadoraPostpago(),
          operadora: usuario.getOperadora(), // Para compatibilidad
          lineas: usuario.getLineas(),
        },
      });
    } catch (error) {
      console.error('Error registrando usuario:', error);

      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
          success: false,
          message: 'Error de validación',
          errors: error.errors.map(e => e.message),
        });
      }

      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
          success: false,
          message: 'Email o número móvil ya registrado',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  static async recargarCupo(req, res) {
    try {
      const { numero_movil } = req.params;
      const { saldo, datos, plataforma, linea_tipo, observaciones } = req.body;

      const usuario = await UsuarioMovil.buscarPorNumero(numero_movil);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      const tipoLinea = linea_tipo || plataforma; // linea_tipo tiene prioridad
      if (saldo === undefined || datos === undefined || !tipoLinea) {
        return res.status(400).json({
          success: false,
          message: 'Saldo, datos y linea_tipo (o plataforma) son requeridos',
        });
      }

      if (tipoLinea === 'prepago' && !usuario.numero_prepago) {
        return res.status(400).json({
          success: false,
          message: 'El usuario no tiene línea prepago registrada',
        });
      }

      if (tipoLinea === 'postpago' && !usuario.numero_postpago) {
        return res.status(400).json({
          success: false,
          message: 'El usuario no tiene línea postpago registrada',
        });
      }

      const cupo = await Cupo.recargarPorUsuario(
        usuario.id,
        parseFloat(saldo),
        parseFloat(datos),
        tipoLinea,
        observaciones
      );

      res.status(201).json({
        success: true,
        message: 'Recarga realizada exitosamente',
        data: {
          id: cupo.id,
          usuario_id: cupo.usuario_id,
          saldo: parseFloat(cupo.saldo),
          saldo_formateado: cupo.formatearSaldo(),
          datos: parseFloat(cupo.datos),
          datos_formateados: cupo.formatearDatos(),
          plataforma: cupo.plataforma,
          linea_tipo: cupo.linea_tipo,
          fecha_recarga: cupo.fecha_recarga,
          fecha_vencimiento: cupo.fecha_vencimiento,
          estado: cupo.getEstado(),
          numero_linea:
            tipoLinea === 'prepago'
              ? usuario.numero_prepago
              : usuario.numero_postpago,
          operadora:
            tipoLinea === 'prepago'
              ? usuario.getOperadoraPrepago()
              : usuario.getOperadoraPostpago(),
        },
      });
    } catch (error) {
      console.error('Error realizando recarga:', error);

      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
          success: false,
          message: 'Error de validación',
          errors: error.errors.map(e => e.message),
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  static async obtenerHistorialCupos(req, res) {
    try {
      const { numero } = req.params;
      const { limit = 10, offset = 0 } = req.query;

      const usuario = await UsuarioMovil.findOne({
        where: { numero_movil: numero, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      const cupos = await Cupo.findAndCountAll({
        where: { numero_movil: numero },
        order: [['fecha_recarga', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      const historial = cupos.rows.map(cupo => ({
        id: cupo.id,
        saldo: parseFloat(cupo.saldo),
        saldo_formateado: cupo.formatearSaldo(),
        datos: parseFloat(cupo.datos),
        datos_formateados: cupo.formatearDatos(),
        plataforma: cupo.plataforma,
        fecha_recarga: cupo.fecha_recarga,
        fecha_vencimiento: cupo.fecha_vencimiento,
        estado: cupo.getEstado(),
        dias_para_vencer: cupo.diasParaVencer(),
        activo: cupo.activo,
        observaciones: cupo.observaciones,
      }));

      res.json({
        success: true,
        data: {
          historial,
          total: cupos.count,
          pagina_actual: Math.floor(offset / limit) + 1,
          total_paginas: Math.ceil(cupos.count / limit),
        },
      });
    } catch (error) {
      console.error('Error obteniendo historial:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  static async obtenerEstadisticas(req, res) {
    try {
      const [
        totalUsuarios,
        usuariosPorOperadora,
        estadisticasCupos,
        cuposProximosAVencer,
      ] = await Promise.all([
        UsuarioMovil.count({ where: { activo: true } }),
        UsuarioMovil.contarPorOperadora(),
        Cupo.obtenerEstadisticasPorPlataforma(),
        Cupo.obtenerCuposProximosAVencer(7),
      ]);

      res.json({
        success: true,
        data: {
          usuarios: {
            total: totalUsuarios,
            por_operadora: usuariosPorOperadora,
          },
          cupos: {
            estadisticas_por_plataforma: estadisticasCupos,
            proximos_a_vencer: cuposProximosAVencer.length,
          },
        },
      });
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  static async buscarUsuarios(req, res) {
    try {
      const { q, operadora, plataforma, limit = 10 } = req.query;

      let whereClause = { activo: true };

      if (q) {
        whereClause[Op.or] = [
          { nombre: { [Op.like]: `%${q}%` } },
          { mail: { [Op.like]: `%${q}%` } },
          { numero_movil: { [Op.like]: `%${q}%` } },
        ];
      }

      if (operadora && operadora.toLowerCase() === 'movistar') {
        const likes = ['0424', '0414'].map(prefijo => ({
          numero_movil: { [Op.like]: `${prefijo}%` },
        }));
        whereClause[Op.and] = [{ [Op.or]: likes }];
      }

      const includeClause = [
        {
          model: Cupo,
          as: 'cupos',
          where: { activo: true },
          required: false,
        },
      ];

      if (plataforma) {
        includeClause[0].where.plataforma = plataforma;
        includeClause[0].required = true;
      }

      const usuarios = await UsuarioMovil.findAll({
        where: whereClause,
        include: includeClause,
        limit: parseInt(limit),
        order: [['nombre', 'ASC']],
      });

      const resultados = usuarios.map(usuario => ({
        id: usuario.id,
        nombre: usuario.nombre,
        mail: usuario.mail,
        cupo_activo:
          usuario.cupos && usuario.cupos.length > 0
            ? {
                saldo: parseFloat(usuario.cupos[0].saldo),
                datos: parseFloat(usuario.cupos[0].datos),
                plataforma: usuario.cupos[0].linea_tipo || null,
                estado: usuario.cupos[0].getEstado(),
              }
            : null,
      }));

      res.json({
        success: true,
        data: resultados,
        total_encontrados: resultados.length,
      });
    } catch (error) {
      console.error('Error buscando usuarios:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Actualizar usuario
  static async actualizarUsuario(req, res) {
    try {
      const { numero } = req.params;
      const { nombre, mail } = req.body;

      if (!numero) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil es requerido',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { numero_movil: numero, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      // Actualizar campos si se proporcionan
      if (nombre) usuario.nombre = nombre;
      if (mail) usuario.mail = mail;

      await usuario.save();

      res.json({
        success: true,
        message: 'Usuario actualizado exitosamente',
        data: {
          id: usuario.id,
          nombre: usuario.nombre,
          mail: usuario.mail,
          numero_movil: usuario.numero_movil,
          operadora: usuario.getOperadora(),
          fecha_registro: usuario.fecha_registro,
          ultima_conexion: usuario.ultima_conexion,
        },
      });
    } catch (error) {
      console.error('Error actualizando usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Eliminar/desactivar usuario
  static async eliminarUsuario(req, res) {
    try {
      const { numero } = req.params;

      if (!numero) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil es requerido',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { numero_movil: numero, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      // Desactivar usuario y sus cupos
      usuario.activo = false;
      await usuario.save();

      // Desactivar todos los cupos del usuario
      await Cupo.update({ activo: false }, { where: { numero_movil: numero } });

      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente',
        data: { numero_movil: numero, activo: false },
      });
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Obtener todos los cupos de un usuario
  static async obtenerCupos(req, res) {
    try {
      const { numero } = req.params;
      const { limit = 10, offset = 0, estado } = req.query;

      if (!numero) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil es requerido',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { numero_movil: numero, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      // Construir condiciones de filtrado
      const where = { numero_movil: numero };
      if (estado) {
        if (estado === 'activo') where.activo = true;
        if (estado === 'inactivo') where.activo = false;
      }

      const { count, rows: cupos } = await Cupo.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['fecha_recarga', 'DESC']],
      });

      const cuposFormateados = cupos.map(cupo => ({
        id: cupo.id,
        saldo: parseFloat(cupo.saldo),
        saldo_formateado: cupo.formatearSaldo(),
        datos: parseFloat(cupo.datos),
        datos_formateados: cupo.formatearDatos(),
        plataforma: cupo.plataforma,
        fecha_recarga: cupo.fecha_recarga,
        fecha_vencimiento: cupo.fecha_vencimiento,
        estado: cupo.getEstado(),
        dias_para_vencer: cupo.diasParaVencer(),
        activo: cupo.activo,
        observaciones: cupo.observaciones,
      }));

      res.json({
        success: true,
        data: {
          cupos: cuposFormateados,
          total: count,
          pagina_actual: Math.floor(offset / limit) + 1,
          total_paginas: Math.ceil(count / limit),
        },
      });
    } catch (error) {
      console.error('Error obteniendo cupos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Crear nuevo cupo (recarga)
  static async crearCupo(req, res) {
    try {
      const { numero } = req.params;
      const { saldo, datos, plataforma, observaciones } = req.body;

      if (
        !numero ||
        saldo === undefined ||
        datos === undefined ||
        !plataforma
      ) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil, saldo, datos y plataforma son requeridos',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { numero_movil: numero, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      // Desactivar cupos anteriores
      await Cupo.update(
        { activo: false },
        { where: { numero_movil: numero, activo: true } }
      );

      // Crear nuevo cupo
      const nuevoCupo = await Cupo.create({
        numero_movil: numero,
        saldo: parseFloat(saldo),
        datos: parseFloat(datos),
        plataforma,
        observaciones: observaciones || null,
        fecha_vencimiento:
          plataforma === 'prepago'
            ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 días
            : null,
        activo: true,
      });

      res.status(201).json({
        success: true,
        message: 'Cupo creado exitosamente',
        data: {
          id: nuevoCupo.id,
          saldo: parseFloat(nuevoCupo.saldo),
          saldo_formateado: nuevoCupo.formatearSaldo(),
          datos: parseFloat(nuevoCupo.datos),
          datos_formateados: nuevoCupo.formatearDatos(),
          plataforma: nuevoCupo.plataforma,
          fecha_recarga: nuevoCupo.fecha_recarga,
          fecha_vencimiento: nuevoCupo.fecha_vencimiento,
          estado: nuevoCupo.getEstado(),
          dias_para_vencer: nuevoCupo.diasParaVencer(),
          activo: nuevoCupo.activo,
          observaciones: nuevoCupo.observaciones,
        },
      });
    } catch (error) {
      console.error('Error creando cupo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Obtener cupo activo del usuario
  static async obtenerCupoActivo(req, res) {
    try {
      const { numero } = req.params;

      if (!numero) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil es requerido',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { numero_movil: numero, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      const cupoActivo = await Cupo.findOne({
        where: { numero_movil: numero, activo: true },
        order: [['fecha_recarga', 'DESC']],
      });

      if (!cupoActivo) {
        return res.json({
          success: true,
          data: null,
          message: 'No hay cupo activo para este usuario',
        });
      }

      res.json({
        success: true,
        data: {
          id: cupoActivo.id,
          saldo: parseFloat(cupoActivo.saldo),
          saldo_formateado: cupoActivo.formatearSaldo(),
          datos: parseFloat(cupoActivo.datos),
          datos_formateados: cupoActivo.formatearDatos(),
          plataforma: cupoActivo.plataforma,
          fecha_recarga: cupoActivo.fecha_recarga,
          fecha_vencimiento: cupoActivo.fecha_vencimiento,
          estado: cupoActivo.getEstado(),
          dias_para_vencer: cupoActivo.diasParaVencer(),
          activo: cupoActivo.activo,
          observaciones: cupoActivo.observaciones,
        },
      });
    } catch (error) {
      console.error('Error obteniendo cupo activo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Obtener cupo específico por ID
  static async obtenerCupo(req, res) {
    try {
      const { numero, cupo_id } = req.params;

      if (!numero || !cupo_id) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil y ID de cupo son requeridos',
        });
      }

      const cupo = await Cupo.findOne({
        where: { id: cupo_id, numero_movil: numero },
      });

      if (!cupo) {
        return res.status(404).json({
          success: false,
          message: 'Cupo no encontrado',
        });
      }

      res.json({
        success: true,
        data: {
          id: cupo.id,
          saldo: parseFloat(cupo.saldo),
          saldo_formateado: cupo.formatearSaldo(),
          datos: parseFloat(cupo.datos),
          datos_formateados: cupo.formatearDatos(),
          plataforma: cupo.plataforma,
          fecha_recarga: cupo.fecha_recarga,
          fecha_vencimiento: cupo.fecha_vencimiento,
          estado: cupo.getEstado(),
          dias_para_vencer: cupo.diasParaVencer(),
          activo: cupo.activo,
          observaciones: cupo.observaciones,
        },
      });
    } catch (error) {
      console.error('Error obteniendo cupo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Actualizar cupo específico
  static async actualizarCupo(req, res) {
    try {
      const { numero, cupo_id } = req.params;
      const { saldo, datos, observaciones } = req.body;

      if (!numero || !cupo_id) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil y ID de cupo son requeridos',
        });
      }

      const cupo = await Cupo.findOne({
        where: { id: cupo_id, numero_movil: numero },
      });

      if (!cupo) {
        return res.status(404).json({
          success: false,
          message: 'Cupo no encontrado',
        });
      }

      // Actualizar campos si se proporcionan
      if (saldo !== undefined) cupo.saldo = parseFloat(saldo);
      if (datos !== undefined) cupo.datos = parseFloat(datos);
      if (observaciones !== undefined) cupo.observaciones = observaciones;

      await cupo.save();

      res.json({
        success: true,
        message: 'Cupo actualizado exitosamente',
        data: {
          id: cupo.id,
          saldo: parseFloat(cupo.saldo),
          saldo_formateado: cupo.formatearSaldo(),
          datos: parseFloat(cupo.datos),
          datos_formateados: cupo.formatearDatos(),
          plataforma: cupo.plataforma,
          fecha_recarga: cupo.fecha_recarga,
          fecha_vencimiento: cupo.fecha_vencimiento,
          estado: cupo.getEstado(),
          dias_para_vencer: cupo.diasParaVencer(),
          activo: cupo.activo,
          observaciones: cupo.observaciones,
        },
      });
    } catch (error) {
      console.error('Error actualizando cupo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Desactivar cupo específico
  static async desactivarCupo(req, res) {
    try {
      const { numero, cupo_id } = req.params;

      if (!numero || !cupo_id) {
        return res.status(400).json({
          success: false,
          message: 'Número móvil y ID de cupo son requeridos',
        });
      }

      const cupo = await Cupo.findOne({
        where: { id: cupo_id, numero_movil: numero },
      });

      if (!cupo) {
        return res.status(404).json({
          success: false,
          message: 'Cupo no encontrado',
        });
      }

      cupo.activo = false;
      await cupo.save();

      res.json({
        success: true,
        message: 'Cupo desactivado exitosamente',
        data: {
          id: cupo.id,
          numero_movil: cupo.numero_movil,
          activo: cupo.activo,
        },
      });
    } catch (error) {
      console.error('Error desactivando cupo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // ============================================
  // NUEVOS MÉTODOS PARA MANEJO DE LÍNEAS PREPAGO/POSTPAGO
  // ============================================
  static async obtenerLineaPrepago(req, res) {
    try {
      const { id } = req.params;

      const linea = await LineaMovil.findOne({
        where: { usuario_id: id, plataforma: 'prepago', activa: true },
        attributes: [
          'id',
          'numero_movil',
          'plataforma',
          'activa',
          'fecha_activacion',
        ],
        include: [
          {
            model: Cupo,
            as: 'cupos',
            required: false,
            attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
          },
        ],
      });

      if (!linea) {
        return res.json({
          success: true,
          data: null,
          message: 'El usuario no tiene línea prepago registrada',
        });
      }

      res.json({
        success: true,
        data: {
          id: linea.id,
          numero_movil: linea.numero_movil,
          plataforma: linea.plataforma,
          activa: linea.activa,
          fecha_activacion: linea.fecha_activacion,
          cupo:
            linea.cupos && linea.cupos.length > 0
              ? linea.cupos[0]
              : null
                ? {
                    id:
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.id,
                    saldo: parseFloat(
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.saldo
                    ),
                    datos: parseFloat(
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.datos
                    ),
                    fecha_actualizacion:
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.fecha_actualizacion,
                  }
                : null,
        },
      });
    } catch (error) {
      console.error('Error obteniendo línea prepago:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Obtener información específica de línea postpago
  static async obtenerLineaPostpago(req, res) {
    try {
      const { id } = req.params;

      const linea = await LineaMovil.findOne({
        where: { usuario_id: id, plataforma: 'postpago', activa: true },
        attributes: [
          'id',
          'numero_movil',
          'plataforma',
          'activa',
          'fecha_activacion',
        ],
        include: [
          {
            model: Cupo,
            as: 'cupos',
            required: false,
            attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
          },
        ],
      });

      if (!linea) {
        return res.json({
          success: true,
          data: null,
          message: 'El usuario no tiene línea postpago registrada',
        });
      }

      res.json({
        success: true,
        data: {
          id: linea.id,
          numero_movil: linea.numero_movil,
          plataforma: linea.plataforma,
          activa: linea.activa,
          fecha_activacion: linea.fecha_activacion,
          cupo:
            linea.cupos && linea.cupos.length > 0
              ? linea.cupos[0]
              : null
                ? {
                    id:
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.id,
                    saldo: parseFloat(
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.saldo
                    ),
                    datos: parseFloat(
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.datos
                    ),
                    fecha_actualizacion:
                      linea.cupos && linea.cupos.length > 0
                        ? linea.cupos[0]
                        : null.fecha_actualizacion,
                  }
                : null,
        },
      });
    } catch (error) {
      console.error('Error obteniendo línea postpago:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Agregar línea prepago a usuario existente
  static async agregarLineaPrepago(req, res) {
    try {
      const { usuario_id } = req.params;
      const { numero_prepago } = req.body;

      if (!numero_prepago) {
        return res.status(400).json({
          success: false,
          message: 'Número de línea prepago es requerido',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { id: usuario_id, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      if (usuario.numero_prepago) {
        return res.status(409).json({
          success: false,
          message: 'El usuario ya tiene una línea prepago registrada',
        });
      }

      // Actualizar usuario con la nueva línea prepago
      usuario.numero_prepago = numero_prepago;
      usuario.operadora_prepago = 'Movistar'; // Solo manejamos Movistar

      await usuario.save();

      res.json({
        success: true,
        message: 'Línea prepago agregada exitosamente',
        data: {
          usuario_id: usuario.id,
          numero_prepago: usuario.numero_prepago,
          operadora_prepago: usuario.getOperadoraPrepago(),
        },
      });
    } catch (error) {
      console.error('Error agregando línea prepago:', error);

      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
          success: false,
          message: 'Este número prepago ya está registrado en otro usuario',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Agregar línea postpago a usuario existente
  static async agregarLineaPostpago(req, res) {
    try {
      const { usuario_id } = req.params;
      const { numero_postpago } = req.body;

      if (!numero_postpago) {
        return res.status(400).json({
          success: false,
          message: 'Número de línea postpago es requerido',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { id: usuario_id, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      if (usuario.numero_postpago) {
        return res.status(409).json({
          success: false,
          message: 'El usuario ya tiene una línea postpago registrada',
        });
      }

      // Actualizar usuario con la nueva línea postpago
      usuario.numero_postpago = numero_postpago;
      usuario.operadora_postpago = 'Movistar'; // Solo manejamos Movistar

      await usuario.save();

      res.json({
        success: true,
        message: 'Línea postpago agregada exitosamente',
        data: {
          usuario_id: usuario.id,
          numero_postpago: usuario.numero_postpago,
          operadora_postpago: usuario.getOperadoraPostpago(),
        },
      });
    } catch (error) {
      console.error('Error agregando línea postpago:', error);

      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
          success: false,
          message: 'Este número postpago ya está registrado en otro usuario',
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Recargar línea específica por tipo
  static async recargarLineaEspecifica(req, res) {
    try {
      const { usuario_id, linea_tipo } = req.params;
      const { saldo, datos, observaciones } = req.body;

      if (!['prepago', 'postpago'].includes(linea_tipo)) {
        return res.status(400).json({
          success: false,
          message: "linea_tipo debe ser 'prepago' o 'postpago'",
        });
      }

      if (saldo === undefined || datos === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Saldo y datos son requeridos',
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { id: usuario_id, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      const numeroLinea =
        linea_tipo === 'prepago'
          ? usuario.numero_prepago
          : usuario.numero_postpago;
      if (!numeroLinea) {
        return res.status(400).json({
          success: false,
          message: `El usuario no tiene línea ${linea_tipo} registrada`,
        });
      }

      // Crear cupo
      const cupo = await Cupo.recargarPorUsuario(
        usuario.id,
        parseFloat(saldo),
        parseFloat(datos),
        linea_tipo,
        observaciones
      );

      res.status(201).json({
        success: true,
        message: `Recarga de línea ${linea_tipo} realizada exitosamente`,
        data: {
          id: cupo.id,
          usuario_id: cupo.usuario_id,
          linea_tipo: cupo.linea_tipo,
          numero_linea: numeroLinea,
          operadora:
            linea_tipo === 'prepago'
              ? usuario.getOperadoraPrepago()
              : usuario.getOperadoraPostpago(),
          saldo: parseFloat(cupo.saldo),
          saldo_formateado: cupo.formatearSaldo(),
          datos: parseFloat(cupo.datos),
          datos_formateados: cupo.formatearDatos(),
          fecha_recarga: cupo.fecha_recarga,
          fecha_vencimiento: cupo.fecha_vencimiento,
          estado: cupo.getEstado(),
          dias_para_vencer: cupo.diasParaVencer(),
        },
      });
    } catch (error) {
      console.error('Error realizando recarga específica:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }

  // Obtener historial de una línea específica
  static async obtenerHistorialLinea(req, res) {
    try {
      const { usuario_id, linea_tipo } = req.params;
      const { limit = 10, offset = 0 } = req.query;

      if (!['prepago', 'postpago'].includes(linea_tipo)) {
        return res.status(400).json({
          success: false,
          message: "linea_tipo debe ser 'prepago' o 'postpago'",
        });
      }

      const usuario = await UsuarioMovil.findOne({
        where: { id: usuario_id, activo: true },
      });

      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }

      const { count, rows: cupos } = await Cupo.findAndCountAll({
        where: {
          usuario_id: usuario_id,
          linea_tipo: linea_tipo,
        },
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['fecha_recarga', 'DESC']],
      });

      const historial = cupos.map(cupo => ({
        id: cupo.id,
        saldo: parseFloat(cupo.saldo),
        saldo_formateado: cupo.formatearSaldo(),
        datos: parseFloat(cupo.datos),
        datos_formateados: cupo.formatearDatos(),
        fecha_recarga: cupo.fecha_recarga,
        fecha_vencimiento: cupo.fecha_vencimiento,
        estado: cupo.getEstado(),
        dias_para_vencer: cupo.diasParaVencer(),
        activo: cupo.activo,
        observaciones: cupo.observaciones,
      }));

      res.json({
        success: true,
        data: {
          usuario_id: usuario.id,
          linea_tipo: linea_tipo,
          numero_linea:
            linea_tipo === 'prepago'
              ? usuario.numero_prepago
              : usuario.numero_postpago,
          operadora:
            linea_tipo === 'prepago'
              ? usuario.getOperadoraPrepago()
              : usuario.getOperadoraPostpago(),
          historial,
          total: count,
          pagina_actual: Math.floor(offset / limit) + 1,
          total_paginas: Math.ceil(count / limit),
        },
      });
    } catch (error) {
      console.error('Error obteniendo historial de línea:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
      });
    }
  }
}

module.exports = MobileApiController;
