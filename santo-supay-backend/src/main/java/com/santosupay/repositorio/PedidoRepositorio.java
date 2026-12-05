package com.santosupay.repositorio;
import com.santosupay.modelo.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {
  List<Pedido> findAllByOrderByIdDesc();
}
