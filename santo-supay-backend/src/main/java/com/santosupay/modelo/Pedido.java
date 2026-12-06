package com.santosupay.modelo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Objects;

@Entity
@Table(name = "pedidos")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String platoNombre;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precioUnitario;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(nullable = false)
    private Integer mesa;

    @Column(length = 120)
    private String cliente;

    @Column(nullable = false, length = 60)
    private String categoriaPago;

    @Column(nullable = false, length = 60)
    private String medioPago;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoPago estadoPago;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoCocina estadoCocina;

    @Column(nullable = false, length = 20)
    private String creadoEn;

    @Column(nullable = false, updatable = false)
    private LocalDateTime fechaCreacion;

    @Column(nullable = false)
    private LocalDateTime fechaActualizacion;

    public Pedido() {
    }

    public Pedido(
            String platoNombre,
            BigDecimal precioUnitario,
            Integer cantidad,
            Integer mesa,
            String cliente,
            String categoriaPago,
            String medioPago
    ) {
        this.platoNombre = platoNombre;
        this.precioUnitario = precioUnitario;
        this.cantidad = cantidad;
        this.mesa = mesa;
        this.cliente = cliente;
        this.categoriaPago = categoriaPago;
        this.medioPago = medioPago;
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime ahora = LocalDateTime.now();
        if (this.fechaCreacion == null) {
            this.fechaCreacion = ahora;
        }
        this.fechaActualizacion = ahora;

        if (this.creadoEn == null || this.creadoEn.trim().isEmpty()) {
            this.creadoEn = this.fechaCreacion.format(DateTimeFormatter.ofPattern("HH:mm"));
        }
        if (this.cantidad == null || this.cantidad < 1) {
            this.cantidad = 1;
        }
        if (this.mesa == null || this.mesa < 1) {
            this.mesa = 1;
        }
        if (this.cliente == null || this.cliente.trim().isEmpty()) {
            this.cliente = "Mesa " + this.mesa;
        }
        if (this.categoriaPago == null || this.categoriaPago.trim().isEmpty()) {
            this.categoriaPago = "Billetera Digital";
        }
        if (this.medioPago == null || this.medioPago.trim().isEmpty()) {
            this.medioPago = "Yape";
        }
        if (this.precioUnitario == null || this.precioUnitario.compareTo(BigDecimal.ZERO) < 0) {
            this.precioUnitario = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        } else {
            this.precioUnitario = this.precioUnitario.setScale(2, RoundingMode.HALF_UP);
        }

        recalcularTotal();

        if (this.estadoPago == null) {
            this.estadoPago = EstadoPago.PENDIENTE;
        }
        if (this.estadoCocina == null) {
            this.estadoCocina = EstadoCocina.PENDIENTE;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.fechaActualizacion = LocalDateTime.now();
        if (this.precioUnitario != null && this.cantidad != null && this.cantidad >= 1) {
            recalcularTotal();
        }
    }

    public void recalcularTotal() {
        BigDecimal unitario = this.precioUnitario != null
                ? this.precioUnitario.setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        int cant = (this.cantidad != null && this.cantidad >= 1) ? this.cantidad : 1;
        this.total = unitario.multiply(BigDecimal.valueOf(cant)).setScale(2, RoundingMode.HALF_UP);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPlatoNombre() { return platoNombre; }
    public void setPlatoNombre(String platoNombre) { this.platoNombre = platoNombre; }
    public BigDecimal getPrecioUnitario() { return precioUnitario; }
    public void setPrecioUnitario(BigDecimal precioUnitario) { this.precioUnitario = precioUnitario; }
    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
    public Integer getMesa() { return mesa; }
    public void setMesa(Integer mesa) { this.mesa = mesa; }
    public String getCliente() { return cliente; }
    public void setCliente(String cliente) { this.cliente = cliente; }
    public String getCategoriaPago() { return categoriaPago; }
    public void setCategoriaPago(String categoriaPago) { this.categoriaPago = categoriaPago; }
    public String getMedioPago() { return medioPago; }
    public void setMedioPago(String medioPago) { this.medioPago = medioPago; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public EstadoPago getEstadoPago() { return estadoPago; }
    public void setEstadoPago(EstadoPago estadoPago) { this.estadoPago = estadoPago; }
    public EstadoCocina getEstadoCocina() { return estadoCocina; }
    public void setEstadoCocina(EstadoCocina estadoCocina) { this.estadoCocina = estadoCocina; }
    public String getCreadoEn() { return creadoEn; }
    public void setCreadoEn(String creadoEn) { this.creadoEn = creadoEn; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fechaCreacion) { this.fechaCreacion = fechaCreacion; }
    public LocalDateTime getFechaActualizacion() { return fechaActualizacion; }
    public void setFechaActualizacion(LocalDateTime fechaActualizacion) { this.fechaActualizacion = fechaActualizacion; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Pedido)) return false;
        Pedido pedido = (Pedido) o;
        return id != null && Objects.equals(id, pedido.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}