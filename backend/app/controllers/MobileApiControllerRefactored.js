const { UsuarioMovil, LineaMovil, Cupo } = require('../models');
const { Op } = require('sequelize');
const ErrorHandler = require('../helpers/errorHandler');
const ResponseFormatter = require('../helpers/responseFormatter');
const Validators = require('../helpers/validators');

/**
 * Controlador refactorizado para la API móvil con mejoras de arquitectura
 * - Manejo consistente de errores
 * - Validaciones unificadas
 * - Formateo de respuestas estandarizado
 * - Documentación JSDoc completa
 * - Métodos más pequeños y enfocados
 */
class MobileApiControllerRefactored {
  // ============================================
  // MÉTODOS DE USUARIOS
  // ============================================

  /**
   * Obtener información completa de usuario por ID
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async obtenerUsuario(req, res) {
    try {
      const { id } = req.params;

      const usuario = await UsuarioMovil.buscarPorIdConLineas(id);

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'obtenerUsuario'
        );
      }

      const data = ResponseFormatter.formatUsuario(
        usuario,
        usuario.lineas || []
      );

      return ResponseFormatter.success(
        res,
        data,
        'Usuario obtenido exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerUsuario');
    }
  }

  /**
   * Obtener todas las líneas de un usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async obtenerLineas(req, res) {
    try {
      const { id } = req.params;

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
            where: { activo: true },
            order: [['fecha_actualizacion', 'DESC']],
            limit: 1,
            attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
          },
        ],
        order: [['plataforma', 'ASC']],
      });

      const data = lineas.map(linea => ResponseFormatter.formatLinea(linea));

      return ResponseFormatter.success(
        res,
        data,
        'Líneas obtenidas exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerLineas');
    }
  }

  /**
   * Registrar nuevo usuario móvil
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async registrarUsuario(req, res) {
    try {
      const { nombre, mail, numero_prepago, numero_postpago } = req.body;

      // Validar que tenga al menos un número de línea
      if (!numero_prepago && !numero_postpago) {
        return ErrorHandler.handleValidationError(
          res,
          'Debe proporcionar al menos un número de línea (numero_prepago o numero_postpago)',
          'registrarUsuario'
        );
      }

      const usuario = await UsuarioMovil.create({
        nombre,
        mail,
      });

      // Crear líneas si se proporcionan
      const lineasCreadas = [];
      if (numero_prepago) {
        const lineaPrepago = await LineaMovil.create({
          usuario_id: usuario.id,
          numero_movil: numero_prepago,
          plataforma: 'prepago',
        });
        lineasCreadas.push(lineaPrepago);
      }

      if (numero_postpago) {
        const lineaPostpago = await LineaMovil.create({
          usuario_id: usuario.id,
          numero_movil: numero_postpago,
          plataforma: 'postpago',
        });
        lineasCreadas.push(lineaPostpago);
      }

      const data = {
        id: usuario.id,
        nombre: usuario.nombre,
        mail: usuario.mail,
        lineas: lineasCreadas.map(linea =>
          ResponseFormatter.formatLinea(linea)
        ),
      };

      return ResponseFormatter.success(
        res,
        data,
        'Usuario registrado exitosamente',
        201
      );
    } catch (error) {
      return ErrorHandler.handleSequelizeError(error, res, 'registrarUsuario');
    }
  }

  /**
   * Actualizar usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async actualizarUsuario(req, res) {
    try {
      const { id } = req.params;
      const { nombre, mail } = req.body;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'actualizarUsuario'
        );
      }

      // Actualizar campos si se proporcionan
      if (nombre) usuario.nombre = nombre;
      if (mail) usuario.mail = mail;

      await usuario.save();

      const data = {
        id: usuario.id,
        nombre: usuario.nombre,
        mail: usuario.mail,
        fecha_registro: usuario.fecha_registro,
        ultima_conexion: usuario.ultima_conexion,
      };

      return ResponseFormatter.success(
        res,
        data,
        'Usuario actualizado exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleSequelizeError(error, res, 'actualizarUsuario');
    }
  }

  /**
   * Eliminar/desactivar usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async eliminarUsuario(req, res) {
    try {
      const { id } = req.params;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'eliminarUsuario'
        );
      }

      // Desactivar usuario
      usuario.activo = false;
      await usuario.save();

      // Desactivar todas las líneas del usuario
      await LineaMovil.update({ activa: false }, { where: { usuario_id: id } });

      // Desactivar todos los cupos del usuario
      await Cupo.update({ activo: false }, { where: { usuario_id: id } });

      const data = { id: id, activo: false };

      return ResponseFormatter.success(
        res,
        data,
        'Usuario eliminado exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'eliminarUsuario');
    }
  }

  /**
   * Buscar usuarios con filtros
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async buscarUsuarios(req, res) {
    try {
      const { q, operadora, plataforma, limit } = req.query;

      let whereClause = { activo: true };

      // Filtro por búsqueda de texto
      if (q) {
        whereClause[Op.or] = [
          { nombre: { [Op.like]: `%${q}%` } },
          { mail: { [Op.like]: `%${q}%` } },
        ];
      }

      const includeClause = [
        {
          model: LineaMovil,
          as: 'lineas',
          where: { activa: true },
          required: false,
          include: [
            {
              model: Cupo,
              as: 'cupos',
              where: { activo: true },
              required: false,
              order: [['fecha_actualizacion', 'DESC']],
              limit: 1,
            },
          ],
        },
      ];

      // Filtro por plataforma
      if (plataforma) {
        includeClause[0].where.plataforma = plataforma;
        includeClause[0].required = true;
      }

      const usuarios = await UsuarioMovil.findAll({
        where: whereClause,
        include: includeClause,
        limit: parseInt(limit) || 10,
        order: [['nombre', 'ASC']],
      });

      const resultados = usuarios.map(usuario => ({
        id: usuario.id,
        nombre: usuario.nombre,
        mail: usuario.mail,
        lineas: usuario.lineas.map(linea =>
          ResponseFormatter.formatLinea(linea)
        ),
      }));

      return ResponseFormatter.success(res, resultados, 'Usuarios encontrados');
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'buscarUsuarios');
    }
  }

  // ============================================
  // MÉTODOS DE CUPOS
  // ============================================

  /**
   * Obtener todos los cupos de un usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async obtenerCupos(req, res) {
    try {
      const { id } = req.params;
      const { limit, offset, estado } = req.query;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(res, 'Usuario', 'obtenerCupos');
      }

      // Construir condiciones de filtrado
      const where = { usuario_id: id };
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

      const data = ResponseFormatter.formatPaginatedResponse(
        cupos,
        count,
        parseInt(limit),
        parseInt(offset),
        ResponseFormatter.formatCupo
      );

      return ResponseFormatter.success(
        res,
        data,
        'Cupos obtenidos exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerCupos');
    }
  }

  /**
   * Crear nuevo cupo (recarga)
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async crearCupo(req, res) {
    try {
      const { id } = req.params;
      const { saldo, datos, linea_tipo, observaciones } = req.body;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(res, 'Usuario', 'crearCupo');
      }

      // Crear cupo usando el nuevo método unificado
      const cupo = await Cupo.recargarPorUsuario(
        usuario.id,
        parseFloat(saldo),
        parseFloat(datos),
        linea_tipo,
        observaciones
      );

      const data = ResponseFormatter.formatCupo(cupo);

      return ResponseFormatter.success(
        res,
        data,
        'Cupo creado exitosamente',
        201
      );
    } catch (error) {
      if (error.message.includes('no tiene línea')) {
        return ErrorHandler.handleValidationError(
          res,
          error.message,
          'crearCupo'
        );
      }
      return ErrorHandler.handleSequelizeError(error, res, 'crearCupo');
    }
  }

  /**
   * Obtener cupo activo del usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async obtenerCupoActivo(req, res) {
    try {
      const { id } = req.params;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'obtenerCupoActivo'
        );
      }

      const cupoActivo = await Cupo.findOne({
        where: { usuario_id: id, activo: true },
        order: [['fecha_recarga', 'DESC']],
      });

      const data = cupoActivo ? ResponseFormatter.formatCupo(cupoActivo) : null;
      const message = cupoActivo
        ? 'Cupo activo obtenido exitosamente'
        : 'No hay cupo activo para este usuario';

      return ResponseFormatter.success(res, data, message);
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerCupoActivo');
    }
  }

  /**
   * Obtener cupo específico por ID
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async obtenerCupo(req, res) {
    try {
      const { id, cupo_id } = req.params;

      const cupo = await Cupo.findOne({
        where: { id: cupo_id, usuario_id: id },
      });

      if (!cupo) {
        return ErrorHandler.handleNotFoundError(res, 'Cupo', 'obtenerCupo');
      }

      const data = ResponseFormatter.formatCupo(cupo);

      return ResponseFormatter.success(res, data, 'Cupo obtenido exitosamente');
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerCupo');
    }
  }

  /**
   * Actualizar cupo específico
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async actualizarCupo(req, res) {
    try {
      const { id, cupo_id } = req.params;
      const { saldo, datos, observaciones } = req.body;

      const cupo = await Cupo.findOne({
        where: { id: cupo_id, usuario_id: id },
      });

      if (!cupo) {
        return ErrorHandler.handleNotFoundError(res, 'Cupo', 'actualizarCupo');
      }

      // Actualizar campos si se proporcionan
      if (saldo !== undefined) cupo.saldo = parseFloat(saldo);
      if (datos !== undefined) cupo.datos = parseFloat(datos);
      if (observaciones !== undefined) cupo.observaciones = observaciones;

      await cupo.save();

      const data = ResponseFormatter.formatCupo(cupo);

      return ResponseFormatter.success(
        res,
        data,
        'Cupo actualizado exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleSequelizeError(error, res, 'actualizarCupo');
    }
  }

  /**
   * Desactivar cupo específico
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async desactivarCupo(req, res) {
    try {
      const { id, cupo_id } = req.params;

      const cupo = await Cupo.findOne({
        where: { id: cupo_id, usuario_id: id },
      });

      if (!cupo) {
        return ErrorHandler.handleNotFoundError(res, 'Cupo', 'desactivarCupo');
      }

      cupo.activo = false;
      await cupo.save();

      const data = {
        id: cupo.id,
        usuario_id: cupo.usuario_id,
        activo: cupo.activo,
      };

      return ResponseFormatter.success(
        res,
        data,
        'Cupo desactivado exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'desactivarCupo');
    }
  }

  // ============================================
  // MÉTODOS DE LÍNEAS ESPECÍFICAS
  // ============================================

  /**
   * Obtener información específica de línea prepago
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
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
            where: { activo: true },
            order: [['fecha_actualizacion', 'DESC']],
            limit: 1,
            attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
          },
        ],
      });

      const data = linea ? ResponseFormatter.formatLinea(linea) : null;
      const message = linea
        ? 'Línea prepago obtenida exitosamente'
        : 'El usuario no tiene línea prepago registrada';

      // Agregar headers para evitar cache
      res.set({
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      });

      return ResponseFormatter.success(res, data, message);
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerLineaPrepago');
    }
  }

  /**
   * Obtener información específica de línea postpago
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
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
            where: { activo: true },
            order: [['fecha_actualizacion', 'DESC']],
            limit: 1,
            attributes: ['id', 'saldo', 'datos', 'fecha_actualizacion'],
          },
        ],
      });

      const data = linea ? ResponseFormatter.formatLinea(linea) : null;
      const message = linea
        ? 'Línea postpago obtenida exitosamente'
        : 'El usuario no tiene línea postpago registrada';

      // Agregar headers para evitar cache
      res.set({
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      });

      return ResponseFormatter.success(res, data, message);
    } catch (error) {
      return ErrorHandler.handleGenericError(
        error,
        res,
        'obtenerLineaPostpago'
      );
    }
  }

  /**
   * Agregar línea prepago a usuario existente
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async agregarLineaPrepago(req, res) {
    try {
      const { id } = req.params;
      const { numero_prepago } = req.body;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'agregarLineaPrepago'
        );
      }

      // Verificar si ya tiene línea prepago
      const lineaExistente = await LineaMovil.findOne({
        where: { usuario_id: id, plataforma: 'prepago', activa: true },
      });

      if (lineaExistente) {
        return ErrorHandler.handleConflictError(
          res,
          'El usuario ya tiene una línea prepago registrada',
          'agregarLineaPrepago'
        );
      }

      // Crear nueva línea prepago
      const linea = await LineaMovil.create({
        usuario_id: id,
        numero_movil: numero_prepago,
        plataforma: 'prepago',
      });

      const data = ResponseFormatter.formatLinea(linea);

      return ResponseFormatter.success(
        res,
        data,
        'Línea prepago agregada exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleSequelizeError(
        error,
        res,
        'agregarLineaPrepago'
      );
    }
  }

  /**
   * Agregar línea postpago a usuario existente
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async agregarLineaPostpago(req, res) {
    try {
      const { id } = req.params;
      const { numero_postpago } = req.body;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'agregarLineaPostpago'
        );
      }

      // Verificar si ya tiene línea postpago
      const lineaExistente = await LineaMovil.findOne({
        where: { usuario_id: id, plataforma: 'postpago', activa: true },
      });

      if (lineaExistente) {
        return ErrorHandler.handleConflictError(
          res,
          'El usuario ya tiene una línea postpago registrada',
          'agregarLineaPostpago'
        );
      }

      // Crear nueva línea postpago
      const linea = await LineaMovil.create({
        usuario_id: id,
        numero_movil: numero_postpago,
        plataforma: 'postpago',
      });

      const data = ResponseFormatter.formatLinea(linea);

      return ResponseFormatter.success(
        res,
        data,
        'Línea postpago agregada exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleSequelizeError(
        error,
        res,
        'agregarLineaPostpago'
      );
    }
  }

  /**
   * Recargar línea específica por tipo
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async recargarLineaEspecifica(req, res) {
    try {
      const { id, linea_tipo } = req.params;
      const { saldo, datos, observaciones } = req.body;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'recargarLineaEspecifica'
        );
      }

      // Crear cupo
      const cupo = await Cupo.recargarPorUsuario(
        usuario.id,
        parseFloat(saldo),
        parseFloat(datos),
        linea_tipo,
        observaciones
      );

      const data = ResponseFormatter.formatCupo(cupo);

      return ResponseFormatter.success(
        res,
        data,
        `Recarga de línea ${linea_tipo} realizada exitosamente`,
        201
      );
    } catch (error) {
      if (error.message.includes('no tiene línea')) {
        return ErrorHandler.handleValidationError(
          res,
          error.message,
          'recargarLineaEspecifica'
        );
      }
      return ErrorHandler.handleSequelizeError(
        error,
        res,
        'recargarLineaEspecifica'
      );
    }
  }

  /**
   * Obtener historial de una línea específica
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
  static async obtenerHistorialLinea(req, res) {
    try {
      const { id, linea_tipo } = req.params;
      const { limit, offset } = req.query;

      const usuario = await UsuarioMovil.findByPk(id, {
        where: { activo: true },
      });

      if (!usuario) {
        return ErrorHandler.handleNotFoundError(
          res,
          'Usuario',
          'obtenerHistorialLinea'
        );
      }

      const { count, rows: cupos } = await Cupo.findAndCountAll({
        where: {
          usuario_id: id,
          linea_tipo: linea_tipo,
        },
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['fecha_recarga', 'DESC']],
      });

      const data = ResponseFormatter.formatPaginatedResponse(
        cupos,
        count,
        parseInt(limit),
        parseInt(offset),
        ResponseFormatter.formatCupo
      );

      return ResponseFormatter.success(
        res,
        data,
        'Historial de línea obtenido exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(
        error,
        res,
        'obtenerHistorialLinea'
      );
    }
  }

  // ============================================
  // MÉTODOS DE ESTADÍSTICAS
  // ============================================

  /**
   * Obtener estadísticas generales
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<void>}
   */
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

      const data = {
        usuarios: {
          total: totalUsuarios,
          por_operadora: usuariosPorOperadora,
        },
        cupos: {
          estadisticas_por_plataforma: estadisticasCupos,
          proximos_a_vencer: cuposProximosAVencer.length,
        },
      };

      return ResponseFormatter.success(
        res,
        data,
        'Estadísticas obtenidas exitosamente'
      );
    } catch (error) {
      return ErrorHandler.handleGenericError(error, res, 'obtenerEstadisticas');
    }
  }
}

module.exports = MobileApiControllerRefactored;
