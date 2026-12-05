package com.santosupay.controlador;

import com.santosupay.modelo.Pedido;
import com.santosupay.modelo.Plato;
import com.santosupay.repositorio.PedidoRepositorio;
import com.santosupay.repositorio.PlatoRepositorio;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoControlador {

  private final PedidoRepositorio pedidoRepo;
  private final PlatoRepositorio platoRepo;

  public PedidoControlador(PedidoRepositorio pedidoRepo, PlatoRepositorio platoRepo) {
    this.pedidoRepo = pedidoRepo;
    this.platoRepo = platoRepo;
  }

  @GetMapping
  public List<Pedido> listar() {
    return pedidoRepo.findAll();
  }

  @PostMapping
  public ResponseEntity<Pedido> crear(
      @RequestBody Pedido pedido,
      @RequestParam(required = false) Long platoId
  ) {
    Plato plato = (platoId != null) ? platoRepo.findById(platoId).orElse(null) : null;

    String nombrePlato = (pedido.getPlatoNombre() != null && !pedido.getPlatoNombre().isBlank())
        ? pedido.getPlatoNombre().trim()
        : (plato != null && plato.getNombre() != null ? plato.getNombre() : "Plato Ayacuchano");

    int cant = (pedido.getCantidad() != null && pedido.getCantidad() > 0)
        ? pedido.getCantidad()
        : 1;

    double precioUnitario = (plato != null && plato.getPrecio() != null)
        ? plato.getPrecio()
        : ((pedido.getTotal() != null && cant > 0) ? pedido.getTotal() / cant : 0.0);

    pedido.setId(null);
    pedido.setMesa(pedido.getMesa() != null ? pedido.getMesa() : 1);
    pedido.setCliente(
        (pedido.getCliente() != null && !pedido.getCliente().isBlank())
            ? pedido.getCliente().trim()
            : "Publico general"
    );
    pedido.setPlatoNombre(nombrePlato);
    pedido.setCantidad(cant);
    pedido.setTotal(precioUnitario * cant);

    if (pedido.getEstado() == null || pedido.getEstado().isBlank()) {
      pedido.setEstado("PENDIENTE");
    }
    if (pedido.getFechaCreacion() == null) {
      pedido.setFechaCreacion(LocalDateTime.now());
    }

    return ResponseEntity.ok(pedidoRepo.save(pedido));
  }

  @PutMapping("/{id}")
  public ResponseEntity<Pedido> actualizar(
      @PathVariable Long id,
      @RequestBody Pedido datos,
      @RequestParam(required = false) Long platoId
  ) {
    return pedidoRepo.findById(id).map(pedido -> {
      if (datos.getMesa() != null) {
        pedido.setMesa(datos.getMesa());
      }
      if (datos.getCliente() != null && !datos.getCliente().isBlank()) {
        pedido.setCliente(datos.getCliente().trim());
      }

      Plato plato = (platoId != null) ? platoRepo.findById(platoId).orElse(null) : null;
      if (plato != null && plato.getNombre() != null) {
        pedido.setPlatoNombre(plato.getNombre());
      } else if (datos.getPlatoNombre() != null && !datos.getPlatoNombre().isBlank()) {
        pedido.setPlatoNombre(datos.getPlatoNombre().trim());
      }

      if (datos.getCantidad() != null && datos.getCantidad() > 0) {
        pedido.setCantidad(datos.getCantidad());
      }

      if (datos.getEstado() != null && !datos.getEstado().isBlank()) {
        pedido.setEstado(datos.getEstado().trim());
      }

      int cant = (pedido.getCantidad() != null && pedido.getCantidad() > 0)
          ? pedido.getCantidad()
          : 1;

      double precioUnitario = 0.0;
      if (plato != null && plato.getPrecio() != null) {
        precioUnitario = plato.getPrecio();
      } else if (pedido.getPlatoNombre() != null) {
        Plato buscado = platoRepo.findAll().stream()
            .filter(p -> p.getNombre() != null && p.getNombre().equalsIgnoreCase(pedido.getPlatoNombre()))
            .findFirst()
            .orElse(null);
        if (buscado != null && buscado.getPrecio() != null) {
          precioUnitario = buscado.getPrecio();
        }
      }

      if (precioUnitario > 0.0) {
        pedido.setTotal(precioUnitario * cant);
      } else if (datos.getTotal() != null) {
        pedido.setTotal(datos.getTotal());
      }

      return ResponseEntity.ok(pedidoRepo.save(pedido));
    }).orElse(ResponseEntity.notFound().build());
  }

  @PatchMapping("/{id}/estado")
  public ResponseEntity<Pedido> cambiarEstado(@PathVariable Long id, @RequestParam String estado) {
    return pedidoRepo.findById(id).map(pedido -> {
      pedido.setEstado(estado);
      return ResponseEntity.ok(pedidoRepo.save(pedido));
    }).orElse(ResponseEntity.notFound().build());
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> eliminar(@PathVariable Long id) {
    if (!pedidoRepo.existsById(id)) {
      return ResponseEntity.notFound().build();
    }
    pedidoRepo.deleteById(id);
    return ResponseEntity.noContent().build();
  }
}