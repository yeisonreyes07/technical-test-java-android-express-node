package com.example.pruebaapp;

import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.cardview.widget.CardView;
import androidx.lifecycle.ViewModelProvider;
import androidx.navigation.NavController;
import androidx.navigation.Navigation;
import androidx.navigation.ui.NavigationUI;
import androidx.appcompat.app.AppCompatActivity;
import com.example.pruebaapp.databinding.ActivityMainBinding;
import com.example.pruebaapp.ui.home.HomeViewModel;
import com.example.pruebaapp.data.model.Usuario;

public class MainActivity extends AppCompatActivity {

    private ActivityMainBinding binding;
    private HomeViewModel homeViewModel;
    
    private TextView textNavHeaderTitle;
    private TextView textNavHeaderSubtitle;
    private TextView textNavHeaderPlan;
    
    // Variable para rastrear la línea activa actual
    private com.example.pruebaapp.data.model.LineaMovil lineaActivaActual;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().getDecorView().setSystemUiVisibility(0);
        
        binding = ActivityMainBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        NavController navController = Navigation.findNavController(this, R.id.nav_host_fragment_content_main);
        
        setupViewModel();
        setupHeaderObservers();
        setupHeaderInteraction();
    }
    
    private void setupViewModel() {
        homeViewModel = new ViewModelProvider(this).get(HomeViewModel.class);
    }
    
    private void setupHeaderObservers() {
        textNavHeaderTitle = binding.navHeader.textNavHeaderTitle;
        textNavHeaderSubtitle = binding.navHeader.textNavHeaderSubtitle;
        textNavHeaderPlan = binding.navHeader.textNavHeaderPlan;
        
        homeViewModel.getUsuario().observe(this, usuario -> {
            if (usuario != null) {
                updateHeader(usuario);
            }
        });
        
        homeViewModel.getLineaActiva().observe(this, lineaActiva -> {
            if (lineaActiva != null) {
                lineaActivaActual = lineaActiva;
                if (textNavHeaderSubtitle != null) {
                    textNavHeaderSubtitle.setText(lineaActiva.getNumeroMovil());
                }
            }
        });
        
        homeViewModel.getCupoActivo().observe(this, cupo -> {
            if (cupo != null && textNavHeaderPlan != null) {
                // Determinar el tipo de plan basado en el cupo activo
                String tipoPlan = "Prepago"; // Por defecto
                textNavHeaderPlan.setText(tipoPlan);
            }
        });
        
        homeViewModel.getErrorMessage().observe(this, errorMessage -> {
            if (errorMessage != null && !errorMessage.isEmpty()) {
                updateHeaderWithDefault();
            }
        });
    }
    
    private void setupHeaderInteraction() {
        CardView accountCard = binding.navHeader.accountCard;
        
        accountCard.setOnClickListener(v -> {
            showUserSelectionDialog();
        });
    }
    
    private void updateHeader(Usuario usuario) {
        if (textNavHeaderTitle != null) {
            String primerNombre = usuario.getPrimerNombre();
            // Asegurar que el nombre se muestre correctamente con acentos
            String saludo = "¡Hola, " + primerNombre + "!";
            textNavHeaderTitle.setText(saludo);
        }
        
        if (textNavHeaderSubtitle != null) {
            // Mostrar el número de la línea activa actual
            if (lineaActivaActual != null) {
                textNavHeaderSubtitle.setText(lineaActivaActual.getNumeroMovil());
            } else {
                // Si no hay línea activa, mostrar la primera línea disponible
                if (usuario.getLineas() != null && !usuario.getLineas().isEmpty()) {
                    lineaActivaActual = usuario.getLineas().get(0);
                    textNavHeaderSubtitle.setText(lineaActivaActual.getNumeroMovil());
                } else {
                    textNavHeaderSubtitle.setText("Sin líneas activas");
                }
            }
        }
        
    }
    
    private void updateHeaderWithDefault() {
        if (textNavHeaderTitle != null) {
            textNavHeaderTitle.setText("¡Hola, Usuario!");
        }
        
        if (textNavHeaderSubtitle != null) {
            textNavHeaderSubtitle.setText("Usuario Demo");
        }
        
        if (textNavHeaderPlan != null) {
            textNavHeaderPlan.setText("Prepago");
        }
    }
    
    
    private void showUserSelectionDialog() {
        // Obtener el usuario actual
        com.example.pruebaapp.data.model.Usuario usuario = homeViewModel.getUsuario().getValue();
        if (usuario == null) {
            android.widget.Toast.makeText(this, "Información del usuario no disponible", 
                android.widget.Toast.LENGTH_SHORT).show();
            return;
        }
        
        java.util.List<String> opciones = new java.util.ArrayList<>();
        java.util.List<String> acciones = new java.util.ArrayList<>();
        
        if (usuario.tienePrepago()) {
            com.example.pruebaapp.data.model.LineaMovil lineaPrepago = usuario.getLineaPrepago();
            if (lineaPrepago != null) {
                opciones.add("📱 Línea Prepago: " + lineaPrepago.getNumeroMovil());
                acciones.add("prepago");
            }
        }
        
        if (usuario.tienePostpago()) {
            com.example.pruebaapp.data.model.LineaMovil lineaPostpago = usuario.getLineaPostpago();
            if (lineaPostpago != null) {
                opciones.add("📞 Línea Postpago: " + lineaPostpago.getNumeroMovil());
                acciones.add("postpago");
            }
        }
        
        opciones.add("🔄 Cambiar Usuario");
        acciones.add("cambiar_usuario");
        
        if (opciones.isEmpty()) {
            android.widget.Toast.makeText(this, "No hay líneas disponibles", 
                android.widget.Toast.LENGTH_SHORT).show();
            return;
        }
        
        new androidx.appcompat.app.AlertDialog.Builder(this)
            .setTitle("Mis Líneas - " + usuario.getPrimerNombre())
            .setItems(opciones.toArray(new String[0]), (dialog, which) -> {
                String accion = acciones.get(which);
                if ("prepago".equals(accion)) {
                    showLineaDetails("Prepago");
                } else if ("postpago".equals(accion)) {
                    showLineaDetails("Postpago");
                } else if ("cambiar_usuario".equals(accion)) {
                    showChangeUserDialog();
                }
            })
            .setNegativeButton("Cerrar", null)
            .show();
    }
    
    private void showLineaDetails(String tipoLinea) {
        if ("Prepago".equals(tipoLinea)) {
            com.example.pruebaapp.data.model.LineaMovil lineaPrepago = homeViewModel.getLineaPrepago().getValue();
            if (lineaPrepago != null) {
                updateMainInterfaceWithLinea(lineaPrepago, "Prepago");
            } else {
                android.widget.Toast.makeText(this, 
                    "Información de línea prepago no disponible", 
                    android.widget.Toast.LENGTH_SHORT).show();
            }
        } else if ("Postpago".equals(tipoLinea)) {
            com.example.pruebaapp.data.model.LineaMovil lineaPostpago = homeViewModel.getLineaPostpago().getValue();
            if (lineaPostpago != null) {
                updateMainInterfaceWithLinea(lineaPostpago, "Postpago");
            } else {
                android.widget.Toast.makeText(this, 
                    "Información de línea postpago no disponible", 
                    android.widget.Toast.LENGTH_SHORT).show();
            }
        }
    }
    
    private void updateMainInterfaceWithLinea(com.example.pruebaapp.data.model.LineaMovil linea, String tipoLinea) {
        if (linea == null || linea.getCupo() == null) return;
        
        // Actualizar la línea activa actual
        lineaActivaActual = linea;
        
        com.example.pruebaapp.data.model.Cupo cupo = linea.getCupo();
        
        // Actualizar el cupo activo temporalmente
        homeViewModel.updateCupoActivoTemporal(cupo);
        
        // Actualizar el header con la nueva línea activa
        if (textNavHeaderSubtitle != null) {
            textNavHeaderSubtitle.setText(linea.getNumeroMovil());
        }
        
        if (textNavHeaderPlan != null) {
            textNavHeaderPlan.setText(tipoLinea);
        }
        
        android.widget.Toast.makeText(this, 
            "Mostrando información de línea " + tipoLinea.toLowerCase() + " (" + linea.getNumeroMovil() + ")", 
            android.widget.Toast.LENGTH_SHORT).show();
    }
    
    
    private void showChangeUserDialog() {
        int[] usuarioIds = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14};
        
        String[] nombres = {
            "Juan Pérez (ID: 1) - Prepago + Postpago",
            "María García (ID: 2) - Prepago + Postpago", 
            "Carlos López (ID: 3) - Prepago + Postpago",
            "Ana Martín (ID: 4) - Prepago + Postpago",
            "Pedro Rodríguez (ID: 5) - Prepago + Postpago",
            "Laura Sánchez (ID: 6) - Solo Prepago",
            "Miguel Torres (ID: 7) - Solo Prepago",
            "Carmen Ruiz (ID: 8) - Solo Prepago",
            "Roberto Silva (ID: 9) - Solo Postpago",
            "Isabel Morales (ID: 10) - Solo Postpago",
            "Diego Herrera (ID: 11) - Solo Postpago",
            "Valentina Castro (ID: 12) - Prepago + Postpago",
            "Andrés Jiménez (ID: 13) - Solo Prepago",
            "Sofía Mendoza (ID: 14) - Solo Postpago"
        };
        
        new androidx.appcompat.app.AlertDialog.Builder(this)
            .setTitle("Cambiar Usuario")
            .setItems(nombres, (dialog, which) -> {
                // Resetear la línea activa actual al cambiar de usuario
                lineaActivaActual = null;
                
                homeViewModel.cambiarUsuario(usuarioIds[which]);
                android.widget.Toast.makeText(this, 
                    "Cambiando a: " + nombres[which], 
                    android.widget.Toast.LENGTH_SHORT).show();
            })
            .setNegativeButton("Cancelar", null)
            .show();
    }

}