package com.santosupay.repositorio;

import com.santosupay.modelo.EstadoCocina;
import com.santosupay.modelo.Pedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {

    Page<Pedido> findAllByOrderByIdDesc(Pageable pageable);

    Page<Pedido> findByEstadoCocinaInOrderByIdAsc(Iterable<EstadoCocina> estados, Pageable pageable);
}