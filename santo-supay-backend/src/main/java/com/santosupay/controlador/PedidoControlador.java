package com.santosupay.controlador;

import com.santosupay.modelo.EstadoCocina;
import com.santosupay.modelo.Pedido;
import com.santosupay.repositorio.PedidoRepositorio;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoControlador {

    private final PedidoRepositorio pedidoRepositorio;

    public PedidoControlador(PedidoRepositorio pedidoRepositorio) {
        this.pedidoRepositorio = pedidoRepositorio;
    }

    @GetMapping
    public Page<Pedido> listarPedidos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return pedidoRepositorio.findAllByOrderByIdDesc(pageable);
    }

    @GetMapping("/cocina")
    public Page<Pedido> listarComandasCocina(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        List<EstadoCocina> activos = Arrays.asList(
                EstadoCocina.PENDIENTE,
                EstadoCocina.EN_PREPARACION,
                EstadoCocina.LISTO
        );
        return pedidoRepositorio.findByEstadoCocinaInOrderByIdAsc(activos, pageable);
    }

    @PostMapping
    public Pedido crearPedido(@RequestBody Pedido pedido) {
        if (pedido.getEstadoCocina() == null) {
            pedido.setEstadoCocina(EstadoCocina.PENDIENTE);
        }
        return pedidoRepositorio.save(pedido);
    }

    @PatchMapping("/{id}/estado-cocina")
    public ResponseEntity<Pedido> actualizarEstadoCocina(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        return pedidoRepositorio.findById(id)
                .map(pedido -> {
                    EstadoCocina nuevoEstado = EstadoCocina.valueOf(body.get("estadoCocina"));
                    pedido.setEstadoCocina(nuevoEstado);
                    return ResponseEntity.ok(pedidoRepositorio.save(pedido));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}