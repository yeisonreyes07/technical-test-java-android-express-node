const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

// Función helper para detectar operadora por número
function getOperadoraFromNumber(numero) {
  // Solo validamos que sea un número Movistar válido
  if (numero.startsWith('0424') || numero.startsWith('0414')) {
    return 'Movistar';
  }
  // Si no es Movistar, es inválido para este sistema
  throw new Error('Solo se aceptan números Movistar: 0414xxxxxxx, 0424xxxxxxx');
}

const LineaMovil = sequelize.define(
  'lineas_movil',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    usuario_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'usuarios_movil',
        key: 'id',
      },
    },
    numero_movil: {
      type: DataTypes.STRING(12),
      allowNull: false,
      unique: {
        msg: 'Este número móvil ya está registrado',
      },
      validate: {
        isValidMovistarMobile(value) {
          if (value) {
            const mobileRegex = /^0(414|424)[0-9]{7}$/;
            if (!mobileRegex.test(value)) {
              throw new Error(
                'Formato de número móvil inválido. Solo se aceptan números Movistar: 0414xxxxxxx, 0424xxxxxxx'
              );
            }
          }
        },
      },
    },
    plataforma: {
      type: DataTypes.ENUM('prepago', 'postpago'),
      allowNull: false,
      validate: {
        isIn: {
          args: [['prepago', 'postpago']],
          msg: 'La plataforma debe ser prepago o postpago',
        },
      },
    },
    activa: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    fecha_activacion: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'lineas_movil',
    timestamps: false, // Deshabilitar timestamps automáticos
    indexes: [
      {
        unique: true,
        fields: ['numero_movil'],
      },
      {
        fields: ['usuario_id'],
      },
      {
        fields: ['plataforma'],
      },
      {
        fields: ['activa'],
      },
      {
        fields: ['usuario_id', 'plataforma'],
      },
    ],
    hooks: {
      beforeValidate: (linea, options) => {
        // Limpiar espacios del número móvil
        if (linea.numero_movil) {
          linea.numero_movil = linea.numero_movil.replace(/\s/g, '');
        }
      },
    },
  }
);

// Métodos de instancia
LineaMovil.prototype.getOperadora = function () {
  const numero = this.numero_movil;
  if (numero && (numero.startsWith('0424') || numero.startsWith('0414'))) {
    return 'Movistar';
  }
  return 'Movistar'; // Solo operamos con Movistar
};

LineaMovil.prototype.getTipoPlataforma = function () {
  return this.plataforma;
};

// Métodos estáticos
LineaMovil.buscarPorNumero = function (numero) {
  return this.findOne({
    where: {
      numero_movil: numero,
    },
  });
};

LineaMovil.buscarPorUsuario = function (usuarioId) {
  return this.findAll({
    where: {
      usuario_id: usuarioId,
      activa: true,
    },
    order: [['fecha_activacion', 'DESC']],
  });
};

LineaMovil.buscarPorUsuarioYPlataforma = function (usuarioId, plataforma) {
  return this.findOne({
    where: {
      usuario_id: usuarioId,
      plataforma: plataforma,
      activa: true,
    },
  });
};

LineaMovil.contarPorPlataforma = function () {
  return this.findAll({
    attributes: ['plataforma', [sequelize.fn('COUNT', '*'), 'total']],
    where: {
      activa: true,
    },
    group: ['plataforma'],
    raw: true,
  });
};

module.exports = LineaMovil;
