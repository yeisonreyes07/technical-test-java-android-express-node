const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const UsuarioMovil = sequelize.define(
  'usuarios_movil',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: 'El nombre no puede estar vacío',
        },
        len: {
          args: [2, 100],
          msg: 'El nombre debe tener entre 2 y 100 caracteres',
        },
      },
    },
    mail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: {
        msg: 'Este email ya está registrado',
      },
      validate: {
        isEmail: {
          msg: 'Debe ser un email válido',
        },
        notEmpty: {
          msg: 'El email no puede estar vacío',
        },
      },
    },
    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    fecha_registro: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    ultima_conexion: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'usuarios_movil',
    timestamps: false, // Deshabilitar timestamps automáticos
    indexes: [
      {
        unique: true,
        fields: ['mail'],
      },
      {
        fields: ['activo'],
      },
    ],
    hooks: {
      beforeValidate: (usuario, options) => {
        // Limpiar espacios del nombre
        if (usuario.nombre) {
          usuario.nombre = usuario.nombre.trim();
        }
        // Convertir email a minúsculas
        if (usuario.mail) {
          usuario.mail = usuario.mail.toLowerCase().trim();
        }
      },
    },
  }
);

// Métodos de instancia
UsuarioMovil.prototype.getLineas = function () {
  const LineaMovil = require('./LineaMovil');
  return LineaMovil.buscarPorUsuario(this.id);
};

UsuarioMovil.prototype.getLineaPrepago = function () {
  const LineaMovil = require('./LineaMovil');
  return LineaMovil.buscarPorUsuarioYPlataforma(this.id, 'prepago');
};

UsuarioMovil.prototype.getLineaPostpago = function () {
  const LineaMovil = require('./LineaMovil');
  return LineaMovil.buscarPorUsuarioYPlataforma(this.id, 'postpago');
};

// Métodos estáticos
UsuarioMovil.buscarPorEmail = function (email) {
  return this.findOne({
    where: {
      mail: email.toLowerCase(),
    },
  });
};

UsuarioMovil.buscarConLineas = function (usuarioId) {
  const LineaMovil = require('./LineaMovil');
  return this.findByPk(usuarioId, {
    include: [
      {
        model: LineaMovil,
        as: 'lineas',
        where: { activa: true },
        required: false,
      },
    ],
  });
};

UsuarioMovil.contarConLineas = function () {
  const LineaMovil = require('./LineaMovil');
  return this.findAll({
    attributes: [
      'id',
      'nombre',
      'mail',
      [sequelize.fn('COUNT', sequelize.col('lineas.id')), 'total_lineas'],
    ],
    include: [
      {
        model: LineaMovil,
        as: 'lineas',
        attributes: [],
        where: { activa: true },
        required: false,
      },
    ],
    group: ['usuarios_movil.id'],
    raw: true,
  });
};

/**
 * Buscar usuario por ID con sus líneas
 * @param {number} id - ID del usuario
 * @returns {Promise<Object>} Usuario con líneas
 */
UsuarioMovil.buscarPorIdConLineas = function (id) {
  const LineaMovil = require('./LineaMovil');
  const Cupo = require('./Cupo');

  return this.findByPk(id, {
    where: { activo: true },
    include: [
      {
        model: LineaMovil,
        as: 'lineas',
        where: { activa: true },
        required: false,
        include: [
          {
            model: Cupo,
            as: 'cupos',
            required: false,
            where: { activo: true },
            order: [['fecha_actualizacion', 'DESC']],
            limit: 1,
          },
        ],
      },
    ],
  });
};

/**
 * Buscar usuario por número móvil (método legacy)
 * @param {string} numero - Número móvil
 * @returns {Promise<Object>} Usuario encontrado
 */
UsuarioMovil.buscarPorNumero = function (numero) {
  const LineaMovil = require('./LineaMovil');

  return this.findOne({
    include: [
      {
        model: LineaMovil,
        as: 'lineas',
        where: { numero_movil: numero, activa: true },
        required: true,
      },
    ],
    where: { activo: true },
  });
};

/**
 * Contar usuarios por operadora
 * @returns {Promise<Array>} Estadísticas por operadora
 */
UsuarioMovil.contarPorOperadora = function () {
  const LineaMovil = require('./LineaMovil');

  return this.findAll({
    attributes: [
      [sequelize.literal("'Movistar'"), 'operadora'],
      [sequelize.fn('COUNT', sequelize.col('usuarios_movil.id')), 'total'],
    ],
    include: [
      {
        model: LineaMovil,
        as: 'lineas',
        attributes: [],
        where: { activa: true },
        required: true,
      },
    ],
    where: { activo: true },
    group: ['operadora'],
    raw: true,
  });
};

module.exports = UsuarioMovil;
