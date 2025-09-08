package com.example.pruebaapp.data.local.database;

import androidx.room.Database;
import androidx.room.Room;
import androidx.room.RoomDatabase;
import androidx.room.TypeConverters;
import android.content.Context;

import com.example.pruebaapp.data.local.dao.UsuarioDao;
import com.example.pruebaapp.data.local.dao.LineaMovilDao;
import com.example.pruebaapp.data.local.dao.CupoDao;
import com.example.pruebaapp.data.local.entity.UsuarioEntity;
import com.example.pruebaapp.data.local.entity.LineaMovilEntity;
import com.example.pruebaapp.data.local.entity.CupoEntity;
import com.example.pruebaapp.data.local.converter.DateConverter;
import com.example.pruebaapp.data.local.converter.ListConverter;

/**
 * Base de datos local usando Room para caché offline
 */
@Database(
    entities = {
        UsuarioEntity.class,
        LineaMovilEntity.class,
        CupoEntity.class
    },
    version = 1,
    exportSchema = false
)
@TypeConverters({DateConverter.class, ListConverter.class})
public abstract class AppDatabase extends RoomDatabase {
    
    private static final String DATABASE_NAME = "movistar_app.db";
    private static volatile AppDatabase INSTANCE;
    
    public abstract UsuarioDao usuarioDao();
    public abstract LineaMovilDao lineaMovilDao();
    public abstract CupoDao cupoDao();
    
    /**
     * Obtener instancia singleton de la base de datos
     */
    public static AppDatabase getInstance(Context context) {
        if (INSTANCE == null) {
            synchronized (AppDatabase.class) {
                if (INSTANCE == null) {
                    INSTANCE = Room.databaseBuilder(
                        context.getApplicationContext(),
                        AppDatabase.class,
                        DATABASE_NAME
                    )
                    .fallbackToDestructiveMigration()
                    .build();
                }
            }
        }
        return INSTANCE;
    }
    
    /**
     * Cerrar la base de datos
     */
    public static void closeDatabase() {
        if (INSTANCE != null && INSTANCE.isOpen()) {
            INSTANCE.close();
            INSTANCE = null;
        }
    }
}
