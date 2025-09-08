const sequelize = require('../../config/database');

const UsuarioMovil = require('./UsuarioMovil');
const LineaMovil = require('./LineaMovil');
const Cupo = require('./Cupo');

// Relación principal: Usuario -> Líneas
UsuarioMovil.hasMany(LineaMovil, {
  foreignKey: 'usuario_id',
  sourceKey: 'id',
  as: 'lineas',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

LineaMovil.belongsTo(UsuarioMovil, {
  foreignKey: 'usuario_id',
  targetKey: 'id',
  as: 'usuario',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// Relación: Línea -> Cupo (uno a muchos para historial)
LineaMovil.hasMany(Cupo, {
  foreignKey: 'linea_id',
  sourceKey: 'id',
  as: 'cupos',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Cupo.belongsTo(LineaMovil, {
  foreignKey: 'linea_id',
  targetKey: 'id',
  as: 'linea',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// Relación directa: Usuario -> Cupo (para compatibilidad)
UsuarioMovil.hasMany(Cupo, {
  foreignKey: 'usuario_id',
  sourceKey: 'id',
  as: 'cupos',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Cupo.belongsTo(UsuarioMovil, {
  foreignKey: 'usuario_id',
  targetKey: 'id',
  as: 'usuario',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// Relaciones específicas por tipo de línea
UsuarioMovil.hasMany(LineaMovil, {
  foreignKey: 'usuario_id',
  sourceKey: 'id',
  as: 'lineas_prepago',
  scope: {
    plataforma: 'prepago',
  },
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

UsuarioMovil.hasMany(LineaMovil, {
  foreignKey: 'usuario_id',
  sourceKey: 'id',
  as: 'lineas_postpago',
  scope: {
    plataforma: 'postpago',
  },
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// Exportar modelos de la API
const models = {
  UsuarioMovil,
  LineaMovil,
  Cupo,
  sequelize,
};

// Sincronizar modelos (solo en desarrollo)
if (process.env.NODE_ENV === 'development') {
  models.sync = async () => {
    try {
      await sequelize.sync({ alter: true });
      console.log('✅ Modelos sincronizados correctamente');
    } catch (error) {
      console.error('❌ Error sincronizando modelos:', error);
    }
  };
}

module.exports = models;
