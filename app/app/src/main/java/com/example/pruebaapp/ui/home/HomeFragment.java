package com.example.pruebaapp.ui.home;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import com.example.pruebaapp.databinding.FragmentHomeBinding;
import com.example.pruebaapp.ui.custom.ArcProgressView;

public class HomeFragment extends Fragment {

private FragmentHomeBinding binding;

    public View onCreateView(@NonNull LayoutInflater inflater,
            ViewGroup container, Bundle savedInstanceState) {
        HomeViewModel homeViewModel =
                new ViewModelProvider(requireActivity()).get(HomeViewModel.class);

        binding = FragmentHomeBinding.inflate(inflater, container, false);
        View root = binding.getRoot();

        // Inicializar repositorio optimizado con el contexto
        homeViewModel.initOptimizedRepository(requireContext());
        
        setupObservers(homeViewModel);
        homeViewModel.verificarEstadoAPI();
        setupDirectAccessListeners();
        
        return root;
    }
    
    private void setupObservers(HomeViewModel homeViewModel) {
        homeViewModel.getErrorMessage().observe(getViewLifecycleOwner(), errorMessage -> {
            if (errorMessage != null && !errorMessage.isEmpty()) {
                android.widget.Toast.makeText(getContext(), errorMessage, android.widget.Toast.LENGTH_LONG).show();
            }
        });
        
        homeViewModel.getIsLoading().observe(getViewLifecycleOwner(), isLoading -> {
        });
        
        homeViewModel.getUsuario().observe(getViewLifecycleOwner(), usuario -> {
            if (usuario != null) {
                updateUserInfo(usuario);
            }
        });
        
        setupUserSwitching(homeViewModel);
        
        if (binding.arcProgressBalance != null) {
            binding.arcProgressBalance.setProgressColor(getResources().getColor(com.example.pruebaapp.R.color.progress_balance, null));
        }
        
        if (binding.arcProgressData != null) {
            binding.arcProgressData.setProgressColor(getResources().getColor(com.example.pruebaapp.R.color.progress_data, null));
        }
        
        homeViewModel.getSaldoFormateado().observe(getViewLifecycleOwner(), saldo -> {
            if (saldo != null && binding.arcProgressBalance != null) {
                binding.arcProgressBalance.setCustomText(saldo);
            }
        });
        
        homeViewModel.getDatosFormateados().observe(getViewLifecycleOwner(), datos -> {
            if (datos != null && binding.arcProgressData != null) {
                binding.arcProgressData.setCustomText(datos);
            }
        });
        
        homeViewModel.getDataUsagePercentage().observe(getViewLifecycleOwner(), percentage -> {
            if (percentage != null && binding.arcProgressData != null) {
                binding.arcProgressData.setProgress(percentage);
            }
        });
        
        homeViewModel.getFechaCorte().observe(getViewLifecycleOwner(), fechaCorte -> {
            if (fechaCorte != null && binding.textCutDate != null) {
                binding.textCutDate.setText(fechaCorte);
            }
        });
        
        homeViewModel.getCupoActivo().observe(getViewLifecycleOwner(), cupo -> {
            if (cupo != null) {
                updateCupoInfo(cupo);
            }
        });
        

        homeViewModel.getCuposUsuario().observe(getViewLifecycleOwner(), cuposResponse -> {
            if (cuposResponse != null) {
                updateCuposUsuarioInfo(cuposResponse);
            }
        });
    }
    
    private void setupDirectAccessListeners() {
        if (binding.cardPlanes != null) {
            binding.cardPlanes.setOnClickListener(v -> openWebUrl("https://www.movistar.com.ve/Particulares/planes-movistar-plus.html"));
        }
        
        if (binding.cardContactanos != null) {
            binding.cardContactanos.setOnClickListener(v -> openWebUrl("https://www.movistar.com.ve/Particulares/Autogestion.html"));
        }
        
        if (binding.cardTienda != null) {
            binding.cardTienda.setOnClickListener(v -> openWebUrl("https://tienda.movistar.com.ve/linea-nueva"));
        }
        
        if (binding.cardClub != null) {
            binding.cardClub.setOnClickListener(v -> openWebUrl("https://www.movistar.com.ve/Particulares/Antesala_club_movistar.html"));
        }

    }
    
    private void openWebUrl(String url) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            startActivity(intent);
        } catch (Exception e) {
            android.util.Log.e("HomeFragment", "Error al abrir URL: " + url, e);
            android.widget.Toast.makeText(getContext(), 
                "No se pudo abrir el enlace", 
                android.widget.Toast.LENGTH_SHORT).show();
        }
    }
    
    
    
    
    
    private void setupUserSwitching(HomeViewModel homeViewModel) {
        if (binding.getRoot().findViewById(android.R.id.content) != null) {
            binding.getRoot().setOnLongClickListener(v -> {
                showUserSelectionDialog(homeViewModel);
                return true;
            });
        }
    }
    
    private void showUserSelectionDialog(HomeViewModel homeViewModel) {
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
        
        new androidx.appcompat.app.AlertDialog.Builder(requireContext())
            .setTitle("Cambiar Usuario (Demo)")
            .setItems(nombres, (dialog, which) -> {
                homeViewModel.cambiarUsuario(usuarioIds[which]);
                android.widget.Toast.makeText(getContext(), 
                    "Cambiando a: " + nombres[which], 
                    android.widget.Toast.LENGTH_SHORT).show();
            })
            .setNegativeButton("Cancelar", null)
            .show();
    }
    
    private void updateUserInfo(com.example.pruebaapp.data.model.Usuario usuario) {
        android.util.Log.d("HomeFragment", "Usuario actualizado: " + usuario.getPrimerNombre() + 
            " (ID: " + usuario.getId() + ") - Líneas: " + usuario.getNumeroLineasActivas());
    }
    
    private void updateCupoInfo(com.example.pruebaapp.data.model.Cupo cupo) {
        if (cupo == null) {
            android.util.Log.w("HomeFragment", "Cupo es null en updateCupoInfo");
            return;
        }
        
        try {
        
        if (binding.arcProgressBalance != null) {
            double saldoActual = cupo.getSaldo();
            double saldoMax = 500.0;
            
            if (saldoMax > 0) {
                int porcentajeSaldo = (int) Math.min(100, (saldoActual / saldoMax) * 100);
                binding.arcProgressBalance.setMax(100);
                binding.arcProgressBalance.setProgress(porcentajeSaldo);
                
                String saldoTexto = String.format("Bs. %.0f\n", saldoActual);
                binding.arcProgressBalance.setCustomText(saldoTexto);
            }
        }
        
        if (binding.arcProgressData != null) {
            double datosActuales = cupo.getDatos();
            double datosMax = 5600.0; 
            
            if (datosMax > 0) {
                int porcentajeDatos = (int) Math.min(100, (datosActuales / datosMax) * 100);
                binding.arcProgressData.setMax(100);
                binding.arcProgressData.setProgress(porcentajeDatos);

                String datosActualesTexto = String.format("%.0f MB", datosActuales);
                String datosMaxTexto = String.format("de %.0f", datosMax);

                binding.textDataAmount.setText(datosActualesTexto);
                binding.textDataTotal.setText(datosMaxTexto);
                
                binding.arcProgressData.setCustomText("");
            }
        }
        
        if (binding.textBalanceRemaining != null) {
            Integer diasParaVencer = cupo.getDiasParaVencer();
            String diasRestantes = (diasParaVencer != null && diasParaVencer > 0) ? 
                "Válido por " + diasParaVencer + " días" : 
                "Disponible";
            binding.textBalanceRemaining.setText(diasRestantes);
        }
        
        if (binding.textDataRemaining != null) {
            String estadoCupo = cupo.getEstado() != null ? cupo.getEstado() : "Disponible";
            binding.textDataRemaining.setText(estadoCupo);
        }
        
        } catch (Exception e) {
            android.util.Log.e("HomeFragment", "Error al actualizar información del cupo", e);
        }
    }
    

    
    
    private void updateCuposUsuarioInfo(com.example.pruebaapp.data.model.CuposResponse cuposResponse) {
        if (cuposResponse == null) return;
        
        android.util.Log.d("HomeFragment", "Cupos del usuario: " + cuposResponse.getTotal() + 
            " total, " + cuposResponse.getActivos() + " activos");
    }
    
    private int getEstadoColor(String estado) {
        if (estado == null) return com.example.pruebaapp.R.color.text_secondary;
        
        switch (estado.toLowerCase()) {
            case "vigente":
                return com.example.pruebaapp.R.color.teal_700;
            case "vencido":
                return com.example.pruebaapp.R.color.red;
            case "próximo a vencer":
                return com.example.pruebaapp.R.color.orange;
            case "sin vencimiento":
                return com.example.pruebaapp.R.color.teal_700;
            default:
                return com.example.pruebaapp.R.color.text_secondary;
        }
    }
    

@Override
    public void onDestroyView() {
        super.onDestroyView();
        binding = null;
    }
}