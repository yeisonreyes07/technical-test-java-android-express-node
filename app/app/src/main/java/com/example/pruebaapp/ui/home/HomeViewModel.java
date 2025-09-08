package com.example.pruebaapp.ui.home;

import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MediatorLiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.example.pruebaapp.data.model.ApiResponse;
import com.example.pruebaapp.data.model.Cupo;
import com.example.pruebaapp.data.model.Usuario;
import com.example.pruebaapp.data.model.LineaMovil;
import com.example.pruebaapp.data.model.LineaEspecifica;
import com.example.pruebaapp.data.model.CuposResponse;
import com.example.pruebaapp.data.repository.MovistarRepository;
import com.example.pruebaapp.data.repository.OptimizedMovistarRepository;
import com.example.pruebaapp.domain.usecase.GetUsuarioUseCase;
import com.example.pruebaapp.domain.repository.UsuarioRepository;
import com.example.pruebaapp.data.repository.UsuarioRepositoryImpl;
import com.example.pruebaapp.utils.ErrorHandler;

public class HomeViewModel extends ViewModel {

    private static final String TAG = "HomeViewModel";
    
    // ID de usuario actual (configurable)
    private int usuarioId = 1; // Por defecto Juan Pérez (ID: 1)
    
    private final MovistarRepository repository;
    private OptimizedMovistarRepository optimizedRepository;
    private GetUsuarioUseCase getUsuarioUseCase;
    
    // LiveData para datos del usuario
    private final MutableLiveData<Usuario> mUsuario;
    private final MutableLiveData<Cupo> mCupoActivo;
    private final MutableLiveData<LineaMovil> mLineaPrepago;
    private final MutableLiveData<LineaMovil> mLineaPostpago;
    private final MutableLiveData<java.util.List<LineaMovil>> mLineasUsuario;
    private final MutableLiveData<CuposResponse> mCuposUsuario;
    private final MutableLiveData<String> mErrorMessage;
    private final MutableLiveData<Boolean> mIsLoading;
    private final MutableLiveData<LineaMovil> mLineaActiva;
    
    // LiveData derivados para la UI
    private final MediatorLiveData<String> mSaldoFormateado;
    private final MediatorLiveData<String> mDatosFormateados;
    private final MediatorLiveData<Integer> mDataUsagePercentage;
    private final MediatorLiveData<String> mEstadoCupo;
    private final MediatorLiveData<String> mFechaCorte;

    public HomeViewModel() {
        repository = MovistarRepository.getInstance();
        
        // Inicializar repositorio optimizado y caso de uso
        // Nota: El contexto se pasará desde el Fragment/Activity
        optimizedRepository = null; // Se inicializará en initOptimizedRepository()
        getUsuarioUseCase = null; // Se inicializará en initOptimizedRepository()
        
        // Log de configuración de red para debugging
        com.example.pruebaapp.data.network.NetworkConfig.logConnectionInfo();
        
        // Inicializar LiveData
        mUsuario = new MutableLiveData<>();
        mCupoActivo = new MutableLiveData<>();
        mLineaPrepago = new MutableLiveData<>();
        mLineaPostpago = new MutableLiveData<>();
        mLineasUsuario = new MutableLiveData<>();
        mCuposUsuario = new MutableLiveData<>();
        mErrorMessage = new MutableLiveData<>();
        mIsLoading = new MutableLiveData<>(false);
        mLineaActiva = new MutableLiveData<>();
        
        // Inicializar datos derivados
        mSaldoFormateado = new MediatorLiveData<>();
        mDatosFormateados = new MediatorLiveData<>();
        mDataUsagePercentage = new MediatorLiveData<>();
        mEstadoCupo = new MediatorLiveData<>();
        mFechaCorte = new MediatorLiveData<>();
        
        setupDerivedData();
        
        // Cargar datos iniciales
        cargarDatosUsuario();
    }
    
    public void initOptimizedRepository(android.content.Context context) {
        if (optimizedRepository == null) {
            optimizedRepository = OptimizedMovistarRepository.getInstance(context);
        }
        if (getUsuarioUseCase == null) {
            UsuarioRepository usuarioRepository = new UsuarioRepositoryImpl(context);
            getUsuarioUseCase = new GetUsuarioUseCase(usuarioRepository);
        }
    }
    
    /**
     * Configurar datos derivados que se actualizan cuando cambia el cupo activo
     */
    private void setupDerivedData() {
        // Formateo de saldo
        mSaldoFormateado.addSource(mCupoActivo, cupo -> {
            if (cupo != null && cupo.getSaldoFormateado() != null) {
                mSaldoFormateado.setValue(cupo.getSaldoFormateado());
            } else {
                mSaldoFormateado.setValue("Bs. 0.00");
            }
        });
        
        // Formateo de datos
        mDatosFormateados.addSource(mCupoActivo, cupo -> {
            if (cupo != null && cupo.getDatosFormateados() != null) {
                mDatosFormateados.setValue(cupo.getDatosFormateados());
            } else {
                mDatosFormateados.setValue("0 MB");
            }
        });
        
        // Porcentaje de uso de datos
        mDataUsagePercentage.addSource(mCupoActivo, cupo -> {
            if (cupo != null) {
                // Calcular porcentaje basado en un total de 5GB (5600 MB)
                double totalMB = 5600;
                double usedMB = cupo.getDatos();
                int percentage = (int) Math.min(100, (usedMB / totalMB) * 100);
                mDataUsagePercentage.setValue(percentage);
            } else {
                mDataUsagePercentage.setValue(0);
            }
        });
        
        // Estado del cupo
        mEstadoCupo.addSource(mCupoActivo, cupo -> {
            if (cupo != null && cupo.getEstado() != null) {
                mEstadoCupo.setValue(cupo.getEstado());
            } else {
                mEstadoCupo.setValue("Sin datos");
            }
        });
        
        // Fecha de corte/vencimiento
        mFechaCorte.addSource(mCupoActivo, cupo -> {
            if (cupo != null) {
                String fechaCorte = formatearFechaCorte(cupo);
                mFechaCorte.setValue(fechaCorte);
            } else {
                mFechaCorte.setValue("Fecha de corte no disponible");
            }
        });
    }
    
    /**
     * Formatear fecha de corte basada en los datos del cupo
     */
    private String formatearFechaCorte(Cupo cupo) {
        if (cupo.getFechaVencimiento() != null && !cupo.getFechaVencimiento().trim().isEmpty()) {
            
            try {
            
                String fecha = cupo.getFechaVencimiento();
              
                if (fecha.contains("T")) {
                    fecha = fecha.split("T")[0];
                }
                //  (DD/MM/YYYY)
                String[] partes = fecha.split("-");
                if (partes.length == 3) {
                    return "Fecha de corte: " + partes[2] + "/" + partes[1] + "/" + partes[0];
                }
                return "Fecha de corte: " + fecha;
            } catch (Exception e) {
                Log.w(TAG, "Error al formatear fecha de vencimiento: " + e.getMessage());
            }
        }
        
        // Si no hay fecha específica, usar días para vencer
        if (cupo.getDiasParaVencer() != null && cupo.getDiasParaVencer() > 0) {
            if (cupo.getDiasParaVencer() == 1) {
                return "Fecha de corte: Mañana";
            } else if (cupo.getDiasParaVencer() <= 7) {
                return "Fecha de corte: En " + cupo.getDiasParaVencer() + " días";
            } else {
                return "Fecha de corte: En " + cupo.getDiasParaVencer() + " días";
            }
        }
        
        // Estado por defecto
        String estado = cupo.getEstado();
        if ("Vigente".equals(estado)) {
            return "Fecha de corte: Plan vigente";
        } else if ("Sin vencimiento".equals(estado)) {
            return "Plan sin fecha de vencimiento";
        } else {
            return "Fecha de corte no disponible";
        }
    }
    
    /**
     * Cargar datos del usuario desde la API
     */
    public void cargarDatosUsuario() {
        mIsLoading.setValue(true);
        mErrorMessage.setValue(null);
        
        Log.d(TAG, "Cargando datos para usuario ID: " + usuarioId);
        
        // Usar repositorio optimizado si está disponible, sino usar el repositorio normal
        LiveData<ApiResponse<Usuario>> usuarioResponse;
        if (optimizedRepository != null) {
            usuarioResponse = optimizedRepository.obtenerUsuario(usuarioId);
        } else {
            usuarioResponse = repository.obtenerUsuario(usuarioId);
        }
        usuarioResponse.observeForever(response -> {
            if (response != null && response.isSuccess() && response.getData() != null) {
                Usuario usuario = response.getData();
                mUsuario.setValue(usuario);
                Log.d(TAG, "Usuario cargado: " + usuario.getNombre());
                
                // Cargar datos adicionales basados en el usuario
                cargarDatosAdicionales(usuario);
            } else {
                String errorMsg = response != null ? response.getMessage() : "Error al cargar usuario";
                mErrorMessage.setValue(errorMsg);
                mIsLoading.setValue(false);
                Log.e(TAG, "Error al cargar usuario: " + errorMsg);
                
                // Cargar datos de ejemplo si falla la API
                cargarDatosEjemplo();
            }
        });
    }
    
    /**
     * Cargar datos adicionales del usuario (cupos, líneas específicas)
     */
    private void cargarDatosAdicionales(Usuario usuario) {
        // Cargar todas las líneas del usuario
        cargarLineasUsuario(usuario.getId());
        
        // Cargar líneas específicas si el usuario tiene ID
        if (usuario.getId() > 0) {
            cargarLineasEspecificas(usuario.getId());
        }
        
        // Nota: determinarLineaActiva() se llama automáticamente después de cargar las líneas
    }
    
    /**
     * Cargar todas las líneas del usuario
     */
    private void cargarLineasUsuario(int usuarioId) {
        // Usar repositorio normal para obtener líneas (OptimizedMovistarRepository no tiene este método)
        LiveData<ApiResponse<java.util.List<LineaMovil>>> lineasResponse = repository.obtenerLineas(usuarioId);
        lineasResponse.observeForever(response -> {
            if (response != null && response.isSuccess() && response.getData() != null) {
                mLineasUsuario.setValue(response.getData());
                
                // Actualizar el objeto Usuario con las líneas cargadas
                Usuario usuarioActual = mUsuario.getValue();
                if (usuarioActual != null) {
                    usuarioActual.setLineas(response.getData());
                    mUsuario.setValue(usuarioActual);
                    
                    // Determinar línea activa después de cargar las líneas
                    determinarLineaActiva(usuarioActual);
                }
                
                Log.d(TAG, "Líneas cargadas para usuario ID: " + usuarioId + " - Total: " + response.getData().size());
            } else {
                Log.w(TAG, "No se pudieron cargar las líneas para usuario ID: " + usuarioId);
            }
        });
    }
    
    /**
     * Cargar líneas específicas (prepago y postpago)
     */
    private void cargarLineasEspecificas(int usuarioId) {
        // Cargar línea prepago
        LiveData<ApiResponse<LineaMovil>> prepagoResponse = repository.obtenerLineaPrepago(usuarioId);
        prepagoResponse.observeForever(response -> {
            if (response != null && response.isSuccess() && response.getData() != null) {
                mLineaPrepago.setValue(response.getData());
                Log.d(TAG, "Línea prepago cargada para usuario ID: " + usuarioId);
            } else {
                Log.w(TAG, "No se pudo cargar línea prepago para usuario ID: " + usuarioId);
            }
        });
        
        // Cargar línea postpago
        LiveData<ApiResponse<LineaMovil>> postpagoResponse = repository.obtenerLineaPostpago(usuarioId);
        postpagoResponse.observeForever(response -> {
            if (response != null && response.isSuccess() && response.getData() != null) {
                mLineaPostpago.setValue(response.getData());
                Log.d(TAG, "Línea postpago cargada para usuario ID: " + usuarioId);
            } else {
                Log.w(TAG, "No se pudo cargar línea postpago para usuario ID: " + usuarioId);
            }
        });
    }
    
    /**
     * Determinar qué línea mostrar por defecto y cargar su cupo
     */
    private void determinarLineaActiva(Usuario usuario) {
        if (usuario.getLineas() != null && !usuario.getLineas().isEmpty()) {
            // Por defecto, mostrar la primera línea activa
            LineaMovil lineaActiva = usuario.getLineas().get(0);
            
            // Actualizar la línea activa
            mLineaActiva.setValue(lineaActiva);
            
            if (lineaActiva.getCupo() != null) {
                mCupoActivo.setValue(lineaActiva.getCupo());
                Log.d(TAG, "Cupo activo establecido para línea: " + lineaActiva.getNumeroMovil());
            }
        }
    }
    
    /**
     * Cargar todos los cupos del usuario (nueva estructura)
     */
    private void cargarCuposUsuario() {
        // Este método ya no es necesario con la nueva estructura
        // Los cupos se cargan a través de las líneas del usuario
        Log.d(TAG, "Cupos del usuario se cargan a través de las líneas");
    }
    
    /**
     * Cargar cupo activo del usuario
     */
    private void cargarCupoActivo() {
        // Este método ya no es necesario con la nueva estructura
        // El cupo activo se determina desde las líneas del usuario
        Log.d(TAG, "Cupo activo se determina desde las líneas del usuario");
        mIsLoading.setValue(false);
    }
    
    /**
     * Cargar datos de ejemplo en caso de error de API
     */
    private void cargarDatosEjemplo() {
        Log.d(TAG, "Cargando datos de ejemplo para usuario ID: " + usuarioId);
        
        // Usuario de ejemplo basado en el ID
        Usuario usuarioEjemplo = new Usuario();
        usuarioEjemplo.setId(usuarioId);
        usuarioEjemplo.setActivo(true);
        
        // Datos específicos por usuario
        switch (usuarioId) {
            case 1:
                usuarioEjemplo.setNombre("Juan Pérez");
                usuarioEjemplo.setMail("juan.perez@example.com");
                break;
            case 2:
                usuarioEjemplo.setNombre("María García");
                usuarioEjemplo.setMail("maria.garcia@example.com");
                break;
            case 3:
                usuarioEjemplo.setNombre("Carlos López");
                usuarioEjemplo.setMail("carlos.lopez@example.com");
                break;
            case 4:
                usuarioEjemplo.setNombre("Ana Martín");
                usuarioEjemplo.setMail("ana.martin@example.com");
                break;
            case 5:
                usuarioEjemplo.setNombre("Pedro Rodríguez");
                usuarioEjemplo.setMail("pedro.rodriguez@example.com");
                break;
            default:
                usuarioEjemplo.setNombre("Usuario Demo");
                usuarioEjemplo.setMail("usuario@example.com");
                break;
        }
        
        // Crear líneas de ejemplo para el usuario
        java.util.List<LineaMovil> lineasEjemplo = crearLineasEjemplo(usuarioId);
        usuarioEjemplo.setLineas(lineasEjemplo);
        
        mUsuario.setValue(usuarioEjemplo);
        cargarCupoEjemplo();
    }
    
    /**
     * Crear líneas de ejemplo para el usuario
     */
    private java.util.List<LineaMovil> crearLineasEjemplo(int usuarioId) {
        java.util.List<LineaMovil> lineas = new java.util.ArrayList<>();
        
        // Crear líneas basadas en el tipo de usuario
        if (usuarioId <= 5 || usuarioId == 12) {
            // Usuarios con prepago + postpago
            LineaMovil lineaPrepago = new LineaMovil();
            lineaPrepago.setId(usuarioId * 2 - 1);
            lineaPrepago.setUsuarioId(usuarioId);
            lineaPrepago.setNumeroMovil("0424" + String.format("%07d", usuarioId * 1000000));
            lineaPrepago.setPlataforma("prepago");
            lineaPrepago.setActiva(true);
            lineaPrepago.setFechaActivacion("2024-01-01T00:00:00.000Z");
            lineas.add(lineaPrepago);
            
            LineaMovil lineaPostpago = new LineaMovil();
            lineaPostpago.setId(usuarioId * 2);
            lineaPostpago.setUsuarioId(usuarioId);
            lineaPostpago.setNumeroMovil("0414" + String.format("%07d", usuarioId * 1000000));
            lineaPostpago.setPlataforma("postpago");
            lineaPostpago.setActiva(true);
            lineaPostpago.setFechaActivacion("2024-01-01T00:00:00.000Z");
            lineas.add(lineaPostpago);
            
        } else if (usuarioId >= 6 && usuarioId <= 8 || usuarioId == 13) {
            // Usuarios solo con prepago
            LineaMovil lineaPrepago = new LineaMovil();
            lineaPrepago.setId(usuarioId * 2 - 1);
            lineaPrepago.setUsuarioId(usuarioId);
            lineaPrepago.setNumeroMovil("0424" + String.format("%07d", usuarioId * 1000000));
            lineaPrepago.setPlataforma("prepago");
            lineaPrepago.setActiva(true);
            lineaPrepago.setFechaActivacion("2024-01-01T00:00:00.000Z");
            lineas.add(lineaPrepago);
            
        } else {
            // Usuarios solo con postpago
            LineaMovil lineaPostpago = new LineaMovil();
            lineaPostpago.setId(usuarioId * 2);
            lineaPostpago.setUsuarioId(usuarioId);
            lineaPostpago.setNumeroMovil("0414" + String.format("%07d", usuarioId * 1000000));
            lineaPostpago.setPlataforma("postpago");
            lineaPostpago.setActiva(true);
            lineaPostpago.setFechaActivacion("2024-01-01T00:00:00.000Z");
            lineas.add(lineaPostpago);
        }
        
        return lineas;
    }
    
    /**
     * Cargar cupo de ejemplo con datos únicos por usuario
     */
    private void cargarCupoEjemplo() {
        Log.d(TAG, "Cargando cupo de ejemplo para usuario ID: " + usuarioId);
        
        // Cupo de ejemplo con datos únicos por usuario
        Cupo cupoEjemplo = new Cupo();
        cupoEjemplo.setActivo(true);
        cupoEjemplo.setObservaciones("Datos de ejemplo para usuario ID: " + usuarioId);
        
        // Datos específicos por usuario para mostrar diferencias
        switch (usuarioId) {
            case 1: // Juan Pérez
                cupoEjemplo.setId(1);
                cupoEjemplo.setLineaId(1);
                cupoEjemplo.setSaldo(15.50);
                cupoEjemplo.setSaldoFormateado("Bs. 15.50");
                cupoEjemplo.setDatos(500.0); // 500 MB
                cupoEjemplo.setDatosFormateados("500 MB");
                cupoEjemplo.setEstado("Vigente");
                cupoEjemplo.setDiasParaVencer(25);
                cupoEjemplo.setFechaRecarga("2024-01-01T10:30:00.000Z");
                cupoEjemplo.setFechaVencimiento("2024-02-15T23:59:59.000Z");
                break;
                
            case 2: // María García
                cupoEjemplo.setId(2);
                cupoEjemplo.setLineaId(3);
                cupoEjemplo.setSaldo(25.00);
                cupoEjemplo.setSaldoFormateado("Bs. 25.00");
                cupoEjemplo.setDatos(1000.0); // 1 GB
                cupoEjemplo.setDatosFormateados("1.00 GB");
                cupoEjemplo.setEstado("Vigente");
                cupoEjemplo.setDiasParaVencer(12);
                cupoEjemplo.setFechaRecarga("2024-01-10T15:20:00.000Z");
                cupoEjemplo.setFechaVencimiento("2024-02-28T23:59:59.000Z");
                break;
                
            case 3: // Carlos López
                cupoEjemplo.setId(3);
                cupoEjemplo.setLineaId(5);
                cupoEjemplo.setSaldo(10.00);
                cupoEjemplo.setSaldoFormateado("Bs. 10.00");
                cupoEjemplo.setDatos(200.0); // 200 MB
                cupoEjemplo.setDatosFormateados("200 MB");
                cupoEjemplo.setEstado("Próximo a vencer");
                cupoEjemplo.setDiasParaVencer(3);
                cupoEjemplo.setFechaRecarga("2024-01-15T09:45:00.000Z");
                cupoEjemplo.setFechaVencimiento("2024-02-20T23:59:59.000Z");
                break;
                
            case 4: // Ana Martín
                cupoEjemplo.setId(4);
                cupoEjemplo.setLineaId(7);
                cupoEjemplo.setSaldo(50.00);
                cupoEjemplo.setSaldoFormateado("Bs. 50.00");
                cupoEjemplo.setDatos(2000.0); // 2 GB
                cupoEjemplo.setDatosFormateados("2.00 GB");
                cupoEjemplo.setEstado("Vigente");
                cupoEjemplo.setDiasParaVencer(8);
                cupoEjemplo.setFechaRecarga("2024-01-20T14:10:00.000Z");
                cupoEjemplo.setFechaVencimiento("2024-02-25T23:59:59.000Z");
                break;
                
            case 5: // Pedro Rodríguez
                cupoEjemplo.setId(5);
                cupoEjemplo.setLineaId(9);
                cupoEjemplo.setSaldo(5.00);
                cupoEjemplo.setSaldoFormateado("Bs. 5.00");
                cupoEjemplo.setDatos(100.0); // 100 MB
                cupoEjemplo.setDatosFormateados("100 MB");
                cupoEjemplo.setEstado("Vigente");
                cupoEjemplo.setDiasParaVencer(15);
                cupoEjemplo.setFechaRecarga("2024-01-05T12:00:00.000Z");
                cupoEjemplo.setFechaVencimiento("2024-02-18T23:59:59.000Z");
                break;
                
            default: // Usuario demo por defecto
                cupoEjemplo.setId(99);
                cupoEjemplo.setLineaId(99);
                cupoEjemplo.setSaldo(150.0);
                cupoEjemplo.setSaldoFormateado("Bs. 150.00");
                cupoEjemplo.setDatos(2500.0); // 2.5 GB
                cupoEjemplo.setDatosFormateados("2.50 GB");
                cupoEjemplo.setEstado("Vigente");
                cupoEjemplo.setDiasParaVencer(15);
                cupoEjemplo.setFechaRecarga("2024-01-05T12:00:00.000Z");
                cupoEjemplo.setFechaVencimiento("2024-02-18T23:59:59.000Z");
                break;
        }
        
        mCupoActivo.setValue(cupoEjemplo);
        Log.d(TAG, "Cupo cargado - Saldo: " + cupoEjemplo.getSaldoFormateado() + 
                   ", Datos: " + cupoEjemplo.getDatosFormateados() + 
                   ", Estado: " + cupoEjemplo.getEstado());
    }
    
    /**
     * Recargar datos desde la API
     */
    public void recargarDatos() {
        Log.d(TAG, "Recargando datos...");
        cargarDatosUsuario();
    }
    
    /**
     * Cambiar el ID de usuario y recargar datos
     */
    public void cambiarUsuario(int nuevoUsuarioId) {
        if (nuevoUsuarioId > 0) {
            this.usuarioId = nuevoUsuarioId;
            Log.d(TAG, "Cambiando a usuario ID: " + usuarioId);
            
            // Limpiar datos temporales al cambiar usuario
            mLineaPrepago.setValue(null);
            mLineaPostpago.setValue(null);
            mLineasUsuario.setValue(null);
            mCuposUsuario.setValue(null);
            
            cargarDatosUsuario();
        }
    }
    
    /**
     * Obtener el ID de usuario actual
     */
    public int getUsuarioId() {
        return usuarioId;
    }
    
    /**
     * Verificar estado de la API
     */
    public void verificarEstadoAPI() {
        LiveData<ApiResponse<java.util.Map<String, Object>>> healthResponse = repository.verificarSaludAPI();
        healthResponse.observeForever(response -> {
            if (response != null && response.isSuccess()) {
                Log.d(TAG, "API funcionando correctamente");
                mErrorMessage.setValue(null);
            } else {
                String errorMsg = response != null ? response.getMessage() : "API no disponible";
                Log.e(TAG, "API no disponible: " + errorMsg);
                mErrorMessage.setValue("API no disponible - usando datos de ejemplo");
            }
        });
    }
    
    /**
     * Recargar línea prepago
     */
    public void recargarLineaPrepago(double saldo, double datos, String observaciones) {
        LiveData<ApiResponse<LineaMovil>> response = repository.recargarLineaPrepago(
            usuarioId, saldo, datos, observaciones);
        response.observeForever(apiResponse -> {
            if (apiResponse != null && apiResponse.isSuccess() && apiResponse.getData() != null) {
                mLineaPrepago.setValue(apiResponse.getData());
                Log.d(TAG, "Línea prepago recargada exitosamente");
            } else {
                String errorMsg = apiResponse != null ? apiResponse.getMessage() : "Error en recarga";
                mErrorMessage.setValue(errorMsg);
                Log.e(TAG, "Error al recargar línea prepago: " + errorMsg);
            }
        });
    }
    
    /**
     * Recargar línea postpago
     */
    public void recargarLineaPostpago(double saldo, double datos, String observaciones) {
        LiveData<ApiResponse<LineaMovil>> response = repository.recargarLineaPostpago(
            usuarioId, saldo, datos, observaciones);
        response.observeForever(apiResponse -> {
            if (apiResponse != null && apiResponse.isSuccess() && apiResponse.getData() != null) {
                mLineaPostpago.setValue(apiResponse.getData());
                Log.d(TAG, "Línea postpago recargada exitosamente");
            } else {
                String errorMsg = apiResponse != null ? apiResponse.getMessage() : "Error en recarga";
                mErrorMessage.setValue(errorMsg);
                Log.e(TAG, "Error al recargar línea postpago: " + errorMsg);
            }
        });
    }
    
    /**
     * Actualizar cupo activo temporalmente (para cambio de línea)
     */
    public void updateCupoActivoTemporal(Cupo cupoTemporal) {
        if (cupoTemporal != null) {
            mCupoActivo.setValue(cupoTemporal);
            Log.d(TAG, "Cupo activo actualizado temporalmente para línea ID: " + cupoTemporal.getLineaId());
        }
    }

    // === GETTERS PARA LA UI ===
    
    public LiveData<Usuario> getUsuario() {
        return mUsuario;
    }
    
    public LiveData<Cupo> getCupoActivo() {
        return mCupoActivo;
    }
    
    public LiveData<LineaMovil> getLineaActiva() {
        return mLineaActiva;
    }
    
    public LiveData<String> getSaldoFormateado() {
        return mSaldoFormateado;
    }
    
    public LiveData<String> getDatosFormateados() {
        return mDatosFormateados;
    }
    
    public LiveData<Integer> getDataUsagePercentage() {
        return mDataUsagePercentage;
    }
    
    public LiveData<String> getEstadoCupo() {
        return mEstadoCupo;
    }
    
    public LiveData<String> getFechaCorte() {
        return mFechaCorte;
    }
    
    public LiveData<String> getErrorMessage() {
        return mErrorMessage;
    }
    
    public LiveData<Boolean> getIsLoading() {
        return mIsLoading;
    }
    
    public LiveData<LineaMovil> getLineaPrepago() {
        return mLineaPrepago;
    }
    
    public LiveData<LineaMovil> getLineaPostpago() {
        return mLineaPostpago;
    }
    
    public LiveData<java.util.List<LineaMovil>> getLineasUsuario() {
        return mLineasUsuario;
    }
    
    public LiveData<CuposResponse> getCuposUsuario() {
        return mCuposUsuario;
    }
    
    // === MÉTODOS LEGACY PARA COMPATIBILIDAD ===
    
    /**
     * @deprecated Usar getSaldoFormateado() en su lugar
     */
    @Deprecated
    public LiveData<Integer> getBalance() {
        MutableLiveData<Integer> balance = new MutableLiveData<>();
        mCupoActivo.observeForever(cupo -> {
            if (cupo != null) {
                balance.setValue((int) cupo.getSaldo());
            } else {
                balance.setValue(250);
            }
        });
        return balance;
    }
    
    /**
     * @deprecated Usar getDatosFormateados() en su lugar
     */
    @Deprecated
    public LiveData<Integer> getDataUsed() {
        MutableLiveData<Integer> dataUsed = new MutableLiveData<>();
        mCupoActivo.observeForever(cupo -> {
            if (cupo != null) {
                dataUsed.setValue((int) cupo.getDatos());
            } else {
                dataUsed.setValue(3500);
            }
        });
        return dataUsed;
    }
    
    /**
     * @deprecated Usar getDataUsagePercentage() en su lugar
     */
    @Deprecated
    public LiveData<Integer> getDataTotal() {
        MutableLiveData<Integer> dataTotal = new MutableLiveData<>();
        dataTotal.setValue(5600); // 5GB fijo
        return dataTotal;
    }
}