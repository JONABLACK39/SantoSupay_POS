import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  PosService,
  PedidoPOS,
  ItemComanda,
  EstadoCocina,
  EstadoMesa,
  MesaEstado,
  BoletaPago
} from './services/pos.service';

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
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private correlativoBoleta = 1;

  // 10 mesas con estado visible para Mozo y Caja
  mesas: MesaEstado[] = Array.from({ length: 10 }, (_, idx) => ({
    numero: idx + 1,
    estado: 'DISPONIBLE' as EstadoMesa,
    reservaNombre: ''
  }));

  // Carta tradicional de Santo Supay
  platos: PlatoCarta[] = [
    { nombre: 'Puca Picante', descripcion: 'Papa, maní tostado y salsa de ají panca', precio: 19.0 },
    { nombre: 'Mondongo Ayacuchano', descripcion: 'Sopa tradicional ayacuchana', precio: 18.0 },
    { nombre: 'Cuy Chactado', descripcion: 'Cuy crocante con papas doradas', precio: 42.0 },
    { nombre: 'Qapchi', descripcion: 'Queso fresco, rocoto y huacatay', precio: 15.0 },
    { nombre: 'Chicharrón de Chancho', descripcion: 'Cerdo dorado con mote y sarza', precio: 26.0 },
    { nombre: 'Pachamanca Express', descripcion: 'Carnes y guarniciones al estilo regional', precio: 34.0 }
  ];

  // Selección múltiple de platos para una misma comanda
  platoParaAgregar = 'Puca Picante';
  cantidadParaAgregar = 1;
  borradorItems: ItemComanda[] = [];

  mesaSeleccionada = 1;
  cliente = '';
  categoriaPago = 'Billetera Digital';
  medioPago = 'Yape';

  // Edición de comanda existente
  pedidoEnEdicion: PedidoPOS | null = null;
  editPlatoNombre = 'Puca Picante';
  editCantidad = 1;
  editItems: ItemComanda[] = [];
  editMesa = 1;
  editCliente = '';
  editMedioPago = 'Yape';

  // Boleta generada y visible en Caja
  boletaActiva: BoletaPago | null = null;

  // Formulario para agregar plato a la carta (Caja)
  nuevoPlatoNombre = '';
  nuevoPlatoDescripcion = '';
  nuevoPlatoPrecio: number | null = null;

  pedidos: PedidoPOS[] = [];
  mensajeEstado = '';

  constructor(private posService: PosService) {}

  ngOnInit(): void {
    this.cargarPedidos();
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
          this.pedidos = res.content.map((p) => this.normalizarPedido(p));
          this.sincronizarMesasConPedidos();
        }
      },
      error: () => {
        // Conserva los pedidos locales si el backend no está activo
      }
    });
  }

  private normalizarPedido(p: PedidoPOS): PedidoPOS {
    const items: ItemComanda[] =
      p.items && p.items.length > 0
        ? p.items.map((it) => ({
            platoNombre: it.platoNombre,
            precioUnitario: Number(it.precioUnitario) || 0,
            cantidad: Number(it.cantidad) || 1,
            subtotal: Number(
              (
                Number(it.subtotal) ||
                (Number(it.precioUnitario) || 0) * (Number(it.cantidad) || 1)
              ).toFixed(2)
            )
          }))
        : [
            {
              platoNombre: p.platoNombre,
              precioUnitario: Number(p.precioUnitario) || 0,
              cantidad: Number(p.cantidad) || 1,
              subtotal: Number(
                (
                  Number(p.total) ||
                  (Number(p.precioUnitario) || 0) * (Number(p.cantidad) || 1)
                ).toFixed(2)
              )
            }
          ];

    const totalCalculado = Number(
      items.reduce((acc, it) => acc + Number(it.subtotal || 0), 0).toFixed(2)
    );
    const resumen = items.map((it) => `${it.cantidad}x ${it.platoNombre}`).join(', ');
    const primera = items[0];

    return {
      ...p,
      items,
      platoNombre: resumen || p.platoNombre,
      precioUnitario: primera ? primera.precioUnitario : Number(p.precioUnitario) || 0,
      cantidad: items.reduce((acc, it) => acc + it.cantidad, 0),
      total: totalCalculado,
      estadoCocina: p.estadoCocina || 'PENDIENTE',
      estadoPago: p.estadoPago || 'PENDIENTE'
    };
  }

  private sincronizarMesasConPedidos(): void {
    for (const m of this.mesas) {
      const tienePendiente = this.pedidos.some(
        (p) => p.mesa === m.numero && p.estadoPago !== 'PAGADO'
      );
      if (tienePendiente && m.estado === 'DISPONIBLE') {
        m.estado = 'OCUPADA';
      }
    }
  }

  // Gestión de estados de las 10 mesas (Mozo y Caja)
  cambiarEstadoMesa(numeroMesa: number, nuevoEstado: EstadoMesa): void {
    const num = Number(numeroMesa);
    const mesaObj = this.mesas.find((m) => m.numero === num);
    if (!mesaObj) return;
    mesaObj.estado = nuevoEstado;
    if (nuevoEstado !== 'RESERVADA') {
      mesaObj.reservaNombre = '';
    }
    this.mensajeEstado = `Mesa ${num} marcada como ${nuevoEstado}.`;
  }

  seleccionarMesaDesdeMapa(numeroMesa: number): void {
    this.mesaSeleccionada = Number(numeroMesa);
    this.editMesa = Number(numeroMesa);
  }

  // Selección múltiple de platos en una misma comanda
  agregarItemABorrador(): void {
    const plato =
      this.platos.find((p) => p.nombre === this.platoParaAgregar) ?? this.platos[0];
    const cant = Math.max(1, Number(this.cantidadParaAgregar) || 1);
    if (!plato) return;

    const existente = this.borradorItems.find((i) => i.platoNombre === plato.nombre);
    if (existente) {
      existente.cantidad += cant;
      existente.subtotal = Number((existente.cantidad * existente.precioUnitario).toFixed(2));
    } else {
      this.borradorItems.push({
        platoNombre: plato.nombre,
        precioUnitario: plato.precio,
        cantidad: cant,
        subtotal: Number((plato.precio * cant).toFixed(2))
      });
    }
    this.cantidadParaAgregar = 1;
  }

  quitarItemBorrador(index: number): void {
    this.borradorItems.splice(index, 1);
  }

  get totalBorrador(): number {
    return Number(
      this.borradorItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2)
    );
  }

  registrarComanda(): void {
    const itemsFinales: ItemComanda[] =
      this.borradorItems.length > 0
        ? this.borradorItems.map((i) => ({ ...i }))
        : (() => {
            const plato =
              this.platos.find((p) => p.nombre === this.platoParaAgregar) ?? this.platos[0];
            const cant = Math.max(1, Number(this.cantidadParaAgregar) || 1);
            return [
              {
                platoNombre: plato.nombre,
                precioUnitario: plato.precio,
                cantidad: cant,
                subtotal: Number((plato.precio * cant).toFixed(2))
              }
            ];
          })();

    const mesaNum = Number(this.mesaSeleccionada) || 1;
    const totalCalculado = Number(
      itemsFinales.reduce((acc, i) => acc + i.subtotal, 0).toFixed(2)
    );
    const resumenPlatos = itemsFinales.map((i) => `${i.cantidad}x ${i.platoNombre}`).join(', ');
    const primerPlato = itemsFinales[0];
    const cantTotal = itemsFinales.reduce((acc, i) => acc + i.cantidad, 0);

    const nuevaComanda: PedidoPOS = {
      id: Date.now(),
      platoNombre: resumenPlatos,
      precioUnitario: primerPlato.precioUnitario,
      cantidad: cantTotal,
      items: itemsFinales,
      mesa: mesaNum,
      cliente: this.cliente.trim() || `Mesa ${mesaNum}`,
      categoriaPago: this.categoriaPago,
      medioPago: this.medioPago,
      total: totalCalculado,
      estadoPago: 'PENDIENTE',
      estadoCocina: 'PENDIENTE',
      creadoEn: new Date().toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    this.cambiarEstadoMesa(mesaNum, 'OCUPADA');

    this.posService.registrarPedido(nuevaComanda).subscribe({
      next: (guardado) => {
        const normalizada = this.normalizarPedido({ ...guardado, items: itemsFinales });
        this.pedidos = [normalizada, ...this.pedidos];
        this.mensajeEstado = `Comanda registrada en Mesa ${normalizada.mesa}: ${normalizada.platoNombre} (S/ ${normalizada.total.toFixed(2)}).`;
      },
      error: () => {
        this.pedidos = [nuevaComanda, ...this.pedidos];
        this.mensajeEstado = `Comanda registrada en sesión local en Mesa ${nuevaComanda.mesa}: ${nuevaComanda.platoNombre}.`;
      }
    });

    this.borradorItems = [];
    this.cantidadParaAgregar = 1;
    this.cliente = '';
  }

  // Modificación de comanda cuando el cliente cambia su pedido
  iniciarEdicionPedido(pedido: PedidoPOS): void {
    const baseItems: ItemComanda[] =
      pedido.items && pedido.items.length > 0
        ? pedido.items.map((i) => ({ ...i }))
        : [
            {
              platoNombre: pedido.platoNombre,
              precioUnitario: pedido.precioUnitario,
              cantidad: pedido.cantidad,
              subtotal: pedido.total
            }
          ];

    this.pedidoEnEdicion = pedido;
    this.editItems = baseItems;
    this.editMesa = Number(pedido.mesa) || 1;
    this.editCliente = pedido.cliente || '';
    this.editMedioPago = pedido.medioPago;
    this.editPlatoNombre = this.platos[0]?.nombre || 'Puca Picante';
    this.editCantidad = 1;
  }

  agregarItemAEdicion(): void {
    const plato =
      this.platos.find((p) => p.nombre === this.editPlatoNombre) ?? this.platos[0];
    const cant = Math.max(1, Number(this.editCantidad) || 1);
    if (!plato) return;

    const existente = this.editItems.find((i) => i.platoNombre === plato.nombre);
    if (existente) {
      existente.cantidad += cant;
      existente.subtotal = Number((existente.cantidad * existente.precioUnitario).toFixed(2));
    } else {
      this.editItems.push({
        platoNombre: plato.nombre,
        precioUnitario: plato.precio,
        cantidad: cant,
        subtotal: Number((plato.precio * cant).toFixed(2))
      });
    }
    this.editCantidad = 1;
  }

  quitarItemEdicion(index: number): void {
    if (this.editItems.length > 1) {
      this.editItems.splice(index, 1);
    }
  }

  guardarEdicionPedido(): void {
    if (!this.pedidoEnEdicion || this.editItems.length === 0) return;

    const mesaNum = Number(this.editMesa) || 1;
    const totalNuevo = Number(
      this.editItems.reduce((acc, i) => acc + i.subtotal, 0).toFixed(2)
    );
    const resumen = this.editItems.map((i) => `${i.cantidad}x ${i.platoNombre}`).join(', ');
    const primera = this.editItems[0];

    const pedidoActualizado: PedidoPOS = {
      ...this.pedidoEnEdicion,
      items: this.editItems.map((i) => ({ ...i })),
      platoNombre: resumen,
      precioUnitario: primera.precioUnitario,
      cantidad: this.editItems.reduce((acc, i) => acc + i.cantidad, 0),
      mesa: mesaNum,
      cliente: this.editCliente.trim() || `Mesa ${mesaNum}`,
      medioPago: this.editMedioPago,
      total: totalNuevo,
      estadoCocina: 'PENDIENTE'
    };

    this.pedidos = this.pedidos.map((p) =>
      p.id === pedidoActualizado.id ? pedidoActualizado : p
    );

    this.posService.actualizarPedido(pedidoActualizado).subscribe();
    this.mensajeEstado = `Comanda de Mesa ${pedidoActualizado.mesa} modificada (S/ ${pedidoActualizado.total.toFixed(2)}).`;
    this.cancelarEdicion();
  }

  cancelarEdicion(): void {
    this.pedidoEnEdicion = null;
    this.editItems = [];
  }

  // Estados en Cocina
  avanzarEstadoCocina(pedido: PedidoPOS, nuevoEstado: EstadoCocina): void {
    pedido.estadoCocina = nuevoEstado;
    if (pedido.id) {
      this.posService.cambiarEstadoCocina(pedido.id, nuevoEstado).subscribe({
        next: (actualizado) => {
          pedido.estadoCocina = actualizado.estadoCocina;
        },
        error: () => {
          // Conserva el estado local si el backend no está disponible
        }
      });
    }
  }

  // Cobro y generación de boleta desde Caja
  generarBoletaYCobrar(pedido: PedidoPOS): void {
    const itemsBoleta: ItemComanda[] =
      pedido.items && pedido.items.length > 0
        ? pedido.items.map((i) => ({ ...i }))
        : [
            {
              platoNombre: pedido.platoNombre,
              precioUnitario: pedido.precioUnitario,
              cantidad: pedido.cantidad,
              subtotal: pedido.total
            }
          ];

    const correlativoStr = String(this.correlativoBoleta++).padStart(6, '0');
    const boleta: BoletaPago = {
      numeroBoleta: `B001-${correlativoStr}`,
      fechaEmision: new Date().toLocaleString('es-PE'),
      mesa: pedido.mesa,
      cliente: pedido.cliente || `Mesa ${pedido.mesa}`,
      medioPago: pedido.medioPago,
      categoriaPago: pedido.categoriaPago,
      items: itemsBoleta,
      total: pedido.total
    };

    pedido.estadoPago = 'PAGADO';
    pedido.boleta = boleta;
    this.boletaActiva = boleta;

    const quedanImpago = this.pedidos.some(
      (p) => p.mesa === pedido.mesa && p.estadoPago !== 'PAGADO'
    );
    if (!quedanImpago) {
      this.cambiarEstadoMesa(pedido.mesa, 'DISPONIBLE');
    }

    this.posService.actualizarPedido(pedido).subscribe();
    this.mensajeEstado = `Boleta ${boleta.numeroBoleta} emitida para Mesa ${boleta.mesa} por S/ ${boleta.total.toFixed(2)}.`;
  }

  cerrarBoleta(): void {
    this.boletaActiva = null;
  }

  imprimirBoleta(): void {
    window.print();
  }

  agregarPlatoCarta(): void {
    const nombre = this.nuevoPlatoNombre.trim();
    const descripcion = this.nuevoPlatoDescripcion.trim() || 'Especialidad regional ayacuchana';
    const precio = Number(this.nuevoPlatoPrecio);

    if (!nombre || !precio || precio <= 0) {
      return;
    }

    this.platos.push({ nombre, descripcion, precio });
    this.platoParaAgregar = nombre;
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
}