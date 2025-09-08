const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Cupo = sequelize.define(
  'cupos',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    linea_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'lineas_movil',
        key: 'id',
      },
    },
    saldo: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.0,
      validate: {
        min: {
          args: [0],
          msg: 'El saldo no puede ser negativo',
        },
        isDecimal: {
          msg: 'El saldo debe ser un número decimal válido',
        },
      },
    },
    datos: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: false,
      defaultValue: 0.0,
      validate: {
        min: {
          args: [0],
          msg: 'Los datos no pueden ser negativos',
        },
        isDecimal: {
          msg: 'Los datos deben ser un número decimal válido',
        },
      },
      comment: 'Datos en MB',
    },
    fecha_actualizacion: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    fecha_recarga: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    fecha_vencimiento: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    observaciones: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'usuarios_movil',
        key: 'id',
      },
    },
    linea_tipo: {
      type: DataTypes.ENUM('prepago', 'postpago'),
      allowNull: true,
    },
  },
  {
    tableName: 'cupos',
    timestamps: false, // Deshabilitar timestamps automáticos
    indexes: [
      {
        fields: ['linea_id'],
      },
      {
        fields: ['usuario_id'],
      },
      {
        fields: ['fecha_actualizacion'],
      },
      {
        fields: ['fecha_vencimiento'],
      },
      {
        fields: ['activo'],
      },
      {
        fields: ['linea_tipo'],
      },
    ],
    hooks: {
      beforeUpdate: (cupo, options) => {
        cupo.fecha_actualizacion = new Date();
      },
    },
  }
);

Cupo.prototype.formatearSaldo = function () {
  const saldo = parseFloat(this.saldo) || 0;
  return `Bs. ${saldo.toFixed(2)}`;
};

Cupo.prototype.formatearDatos = function () {
  const datos = parseFloat(this.datos) || 0;
  if (datos >= 1024) {
    return `${(datos / 1024).toFixed(2)} GB`;
  }
  return `${datos.toFixed(0)} MB`;
};

/**
 * Obtener el estado del cupo
 * @returns {string} Estado del cupo
 */
Cupo.prototype.getEstado = function () {
  if (!this.activo) return 'inactivo';
  if (this.fecha_vencimiento && new Date() > this.fecha_vencimiento)
    return 'vencido';
  return 'activo';
};

/**
 * Calcular días para vencer
 * @returns {number|null} Días para vencer o null si no tiene vencimiento
 */
Cupo.prototype.diasParaVencer = function () {
  if (!this.fecha_vencimiento) return null;
  const hoy = new Date();
  const vencimiento = new Date(this.fecha_vencimiento);
  const diffTime = vencimiento - hoy;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

Cupo.buscarPorLinea = function (lineaId) {
  return this.findOne({
    where: {
      linea_id: lineaId,
    },
  });
};

Cupo.buscarPorUsuario = function (usuarioId) {
  const LineaMovil = require('./LineaMovil');
  return this.findAll({
    include: [
      {
        model: LineaMovil,
        as: 'linea',
        where: { usuario_id: usuarioId },
        required: true,
      },
    ],
  });
};

Cupo.obtenerEstadisticasPorPlataforma = function () {
  const LineaMovil = require('./LineaMovil');
  return this.findAll({
    attributes: [
      [sequelize.col('linea.plataforma'), 'plataforma'],
      [sequelize.fn('COUNT', '*'), 'total_cupos'],
      [sequelize.fn('SUM', sequelize.col('Cupo.saldo')), 'saldo_total'],
      [sequelize.fn('AVG', sequelize.col('Cupo.datos')), 'promedio_datos'],
    ],
    include: [
      {
        model: LineaMovil,
        as: 'linea',
        attributes: [],
        required: true,
      },
    ],
    group: ['linea.plataforma'],
    raw: true,
  });
};

Cupo.crearCupo = function (lineaId, saldo, datos) {
  return this.create({
    linea_id: lineaId,
    saldo,
    datos,
  });
};

/**
 * Recargar cupo por usuario ID (nuevo método unificado)
 * @param {number} usuarioId - ID del usuario
 * @param {number} saldo - Saldo a recargar
 * @param {number} datos - Datos en MB
 * @param {string} lineaTipo - Tipo de línea (prepago/postpago)
 * @param {string} observaciones - Observaciones opcionales
 * @returns {Promise<Object>} Cupo creado
 */
Cupo.recargarPorUsuario = async function (
  usuarioId,
  saldo,
  datos,
  lineaTipo,
  observaciones = null
) {
  const LineaMovil = require('./LineaMovil');

  const linea = await LineaMovil.findOne({
    where: {
      usuario_id: usuarioId,
      plataforma: lineaTipo,
      activa: true,
    },
  });

  if (!linea) {
    throw new Error(`Usuario no tiene línea ${lineaTipo} activa`);
  }

  await this.update(
    { activo: false },
    { where: { linea_id: linea.id, activo: true } }
  );

  return this.create({
    linea_id: linea.id,
    saldo: parseFloat(saldo),
    datos: parseFloat(datos),
    observaciones: observaciones,
    fecha_vencimiento:
      lineaTipo === 'prepago'
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 días
        : null,
    activo: true,
  });
};

/**
 * Obtener cupos próximos a vencer
 * @param {number} dias - Días para considerar próximos a vencer
 * @returns {Promise<Array>} Cupos próximos a vencer
 */
Cupo.obtenerCuposProximosAVencer = function (dias = 7) {
  const fechaLimite = new Date();
  fechaLimite.setDate(fechaLimite.getDate() + dias);

  return this.findAll({
    where: {
      activo: true,
      fecha_vencimiento: {
        [require('sequelize').Op.lte]: fechaLimite,
        [require('sequelize').Op.gte]: new Date(),
      },
    },
    include: [
      {
        model: require('./LineaMovil'),
        as: 'linea',
        required: true,
        include: [
          {
            model: require('./UsuarioMovil'),
            as: 'usuario',
            required: true,
          },
        ],
      },
    ],
  });
};

/**
 * Obtener estadísticas por plataforma
 * @returns {Promise<Array>} Estadísticas por plataforma
 */
Cupo.obtenerEstadisticasPorPlataforma = function () {
  const LineaMovil = require('./LineaMovil');

  return this.findAll({
    attributes: [
      [require('sequelize').col('linea.plataforma'), 'plataforma'],
      [require('sequelize').fn('COUNT', '*'), 'total_cupos'],
      [
        require('sequelize').fn('SUM', require('sequelize').col('Cupo.saldo')),
        'saldo_total',
      ],
      [
        require('sequelize').fn('AVG', require('sequelize').col('Cupo.datos')),
        'promedio_datos',
      ],
    ],
    include: [
      {
        model: LineaMovil,
        as: 'linea',
        attributes: [],
        required: true,
      },
    ],
    where: { activo: true },
    group: ['linea.plataforma'],
    raw: true,
  });
};

module.exports = Cupo;
