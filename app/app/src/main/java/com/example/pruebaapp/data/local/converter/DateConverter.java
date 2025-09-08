package com.example.pruebaapp.data.local.converter;

import androidx.room.TypeConverter;
import java.util.Date;

/**
 * Convertidor de fechas para Room Database
 */
public class DateConverter {
    
    @TypeConverter
    public static Date fromTimestamp(Long value) {
        return value == null ? null : new Date(value);
    }
    
    @TypeConverter
    public static Long dateToTimestamp(Date date) {
        return date == null ? null : date.getTime();
    }
}
