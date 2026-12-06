import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PosService, PedidoPOS, EstadoCocina } from './services/pos.service';

export type RolVista = 'MOZO' | 'COCINA' | 'CAJA';

interface PlatoCarta {
  nombre: string;
  descripcion: string;
  precio: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  vistaActiva: RolVista = 'MOZO';
  private pollTimer: any;

  // Carta inicial de Santo Supay
  platos: PlatoCarta[] = [
    { nombre: 'Puca Picante', descripcion: 'Papa, maní tostado y salsa de ají panca', precio: 19.0 },
    { nombre: 'Mondongo Ayacuchano', descripcion: 'Sopa tradicional ayacuchana', precio: 18.0 },
    { nombre: 'Cuy Chactado', descripcion: 'Cuy crocante con papas doradas', precio: 42.0 },
    { nombre: 'Qapchi', descripcion: 'Queso fresco, rocoto y huacatay', precio: 15.0 },
    { nombre: 'Chicharrón de Chancho', descripcion: 'Cerdo dorado con mote y sarza', precio: 26.0 },
    { nombre: 'Pachamanca Express', descripcion: 'Carnes y guarniciones al estilo regional', precio: 34.0 }
  ];

  // Formulario de comanda (Mozo)
  platoSeleccionado = 'Puca Picante';
  cantidad = 1;
  mesa = 1;
  cliente = '';
  categoriaPago = 'Billetera Digital';
  medioPago = 'Yape';

  // Formulario para agregar plato a la carta (Caja)
  nuevoPlatoNombre = '';
  nuevoPlatoDescripcion = '';
  nuevoPlatoPrecio: number | null = null;

  // Pedidos cargados desde backend o memoria local
  pedidos: PedidoPOS[] = [];
  mensajeEstado = '';

  constructor(private posService: PosService) {}

  ngOnInit(): void {
    this.cargarPedidos();
    // Refresco ligero cada 5s para mantener Cocina y Caja sincronizadas
    this.pollTimer = setInterval(() => this.cargarPedidos(), 5000);
  }

  ngOnDestroy(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
    }
  }

  cambiarVista(vista: RolVista): void {
    this.vistaActiva = vista;
    this.cargarPedidos();
  }

  cargarPedidos(): void {
    this.posService.obtenerPedidos(0, 50).subscribe({
      next: (res) => {
        if (res && Array.isArray(res.content)) {
          this.pedidos = res.content;
        }
      },
      error: () => {
        // Si el backend aún no está encendido, mantiene los pedidos locales en sesión
      }
    });
  }

  registrarComanda(): void {
    const platoObj = this.platos.find((p) => p.nombre === this.platoSeleccionado) ?? this.platos[0];
    const cant = Math.max(1, Number(this.cantidad) || 1);
    const totalCalculado = Number((platoObj.precio * cant).toFixed(2));

    const nuevaComanda: PedidoPOS = {
      id: Date.now(),
      platoNombre: platoObj.nombre,
      precioUnitario: platoObj.precio,
      cantidad: cant,
      mesa: Math.max(1, Number(this.mesa) || 1),
      cliente: this.cliente.trim() || `Mesa ${this.mesa}`,
      categoriaPago: this.categoriaPago,
      medioPago: this.medioPago,
      total: totalCalculado,
      estadoPago: 'PENDIENTE',
      estadoCocina: 'PENDIENTE',
      creadoEn: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
    };

    this.posService.registrarPedido(nuevaComanda).subscribe({
      next: (guardado) => {
        this.pedidos = [guardado, ...this.pedidos];
        this.mensajeEstado = `Comanda enviada a Cocina (Mesa ${guardado.mesa} - ${guardado.platoNombre}).`;
      },
      error: () => {
        this.pedidos = [nuevaComanda, ...this.pedidos];
        this.mensajeEstado = `Comanda registrada en sesión local y enviada a Cocina (Mesa ${nuevaComanda.mesa}).`;
      }
    });

    this.cantidad = 1;
    this.cliente = '';
  }

  avanzarEstadoCocina(pedido: PedidoPOS, nuevoEstado: EstadoCocina): void {
    pedido.estadoCocina = nuevoEstado;
    if (pedido.id) {
      this.posService.cambiarEstadoCocina(pedido.id, nuevoEstado).subscribe({
        next: (actualizado) => {
          pedido.estadoCocina = actualizado.estadoCocina;
        },
        error: () => {
          // Mantiene el estado actualizado localmente si el servidor no responde
        }
      });
    }
  }

  marcarComoPagado(pedido: PedidoPOS): void {
    pedido.estadoPago = 'PAGADO';
  }

  agregarPlatoCarta(): void {
    const nombre = this.nuevoPlatoNombre.trim();
    const descripcion = this.nuevoPlatoDescripcion.trim() || 'Especialidad regional ayacuchana';
    const precio = Number(this.nuevoPlatoPrecio);

    if (!nombre || !precio || precio <= 0) {
      return;
    }

    this.platos.push({ nombre, descripcion, precio });
    this.platoSeleccionado = nombre;
    this.nuevoPlatoNombre = '';
    this.nuevoPlatoDescripcion = '';
    this.nuevoPlatoPrecio = null;
    this.mensajeEstado = `Plato "${nombre}" agregado a la carta.`;
  }

  get ventasRegistradas(): number {
    return this.pedidos
      .filter((p) => p.estadoPago === 'PAGADO')
      .reduce((acc, p) => acc + p.total, 0);
  }

  get comandasActivasCount(): number {
    return this.pedidos.filter((p) => p.estadoCocina !== 'LISTO').length;
  }

  get comandasCocina(): PedidoPOS[] {
    return this.pedidos.filter((p) => p.estadoCocina !== 'LISTO' || this.vistaActiva === 'COCINA');
  }
}