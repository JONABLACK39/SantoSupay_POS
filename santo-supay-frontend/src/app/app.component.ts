import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pos-shell">
      <header class="banner no-print">
        <div class="banner-brand">
          <img
            src="assets/santo-supay.jpg"
            alt="Santo Supay — Sabor y Tradición Ayacuchana"
            class="logo-oficial"
          />
          <div>
            <h1>SANTO SUPAY</h1>
            <p class="subtitle">Sabor y Tradición Ayacuchana • Sistema POS</p>
          </div>
        </div>
        <div class="banner-status">
          <span class="pill-gold">Ayacucho • Perú</span>
          <button *ngIf="token" class="btn-outline" (click)="cerrarSesion()">Salir</button>
        </div>
      </header>

      <!-- LOGIN -->
      <section *ngIf="!token" class="login-card">
        <img
          src="assets/santo-supay.jpg"
          alt="Santo Supay"
          class="login-logo"
        />
        <h2>Acceso al Sistema POS</h2>
        <p class="muted">Ingresa tus credenciales para operar caja, comandas y boletas.</p>
        <form (ngSubmit)="login()" class="stack-form">
          <div>
            <label>Usuario</label>
            <input [(ngModel)]="usuario" name="usuario" required placeholder="admin">
          </div>
          <div>
            <label>Contraseña</label>
            <input [(ngModel)]="password" name="password" type="password" required placeholder="••••••••">
          </div>
          <button type="submit" class="btn-primary full-width">Ingresar al POS</button>
          <p *ngIf="errorMsg" class="error-text">{{ errorMsg }}</p>
        </form>
      </section>

      <!-- SISTEMA POS -->
      <main *ngIf="token" class="pos-grid">
        <!-- KPIs -->
        <section class="kpi-row no-print">
          <div class="kpi-card">
            <span class="kpi-label">Ventas Registradas</span>
            <strong class="kpi-value">S/ {{ totalVentas | number:'1.2-2' }}</strong>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Comandas Activas</span>
            <strong class="kpi-value">{{ pedidos.length }}</strong>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Platos en Carta</span>
            <strong class="kpi-value">{{ platos.length }}</strong>
          </div>
        </section>

        <!-- NUEVO PEDIDO -->
        <section class="panel no-print">
          <h3 class="panel-title">Registrar Pedido y Medio de Pago (Perú)</h3>
          <div class="grid-form">
            <div>
              <label>Plato</label>
              <select [(ngModel)]="platoIdSeleccionado">
                <option *ngFor="let p of platos" [ngValue]="p.id">
                  {{ p.nombre }} — S/ {{ p.precio | number:'1.2-2' }}
                </option>
              </select>
            </div>
            <div>
              <label>Cantidad</label>
              <input [(ngModel)]="cantidad" type="number" min="1" step="1">
            </div>
            <div>
              <label>N° de Mesa</label>
              <input [(ngModel)]="mesa" type="number" min="1" step="1">
            </div>
            <div>
              <label>Cliente</label>
              <input [(ngModel)]="cliente" placeholder="Nombre del cliente">
            </div>
            <div>
              <label>Categoría de Pago</label>
              <select [(ngModel)]="categoriaPago" (ngModelChange)="onCategoriaChange()">
                <option value="BILLETERA">Billetera Digital</option>
                <option value="TARJETA">Tarjeta</option>
                <option value="EFECTIVO">Efectivo</option>
              </select>
            </div>
            <div>
              <label>Medio / Red / Detalle</label>
              <select *ngIf="categoriaPago === 'BILLETERA'" [(ngModel)]="detallePago">
                <option value="Yape">Yape</option>
                <option value="Plin">Plin</option>
                <option value="Bim">Bim</option>
                <option value="Agora PAY">Agora PAY</option>
                <option value="Tunki">Tunki</option>
              </select>
              <select *ngIf="categoriaPago === 'TARJETA'" [(ngModel)]="detallePago">
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
                <option value="American Express">American Express</option>
                <option value="Diners Club">Diners Club</option>
              </select>
              <input *ngIf="categoriaPago === 'EFECTIVO'" [(ngModel)]="detallePago" placeholder="Pago en soles (S/)">
            </div>
            <div class="align-end">
              <button class="btn-gold full-width" (click)="crearPedido()">Registrar Comanda</button>
            </div>
          </div>
        </section>

        <!-- AGREGAR PLATO RÁPIDO -->
        <section class="panel no-print">
          <h3 class="panel-title">Agregar Plato a la Carta</h3>
          <div class="grid-form">
            <div>
              <label>Nombre del Plato</label>
              <input [(ngModel)]="nuevoPlatoNombre" placeholder="Ej. Pachamanca Ayacuchana">
            </div>
            <div>
              <label>Descripción</label>
              <input [(ngModel)]="nuevoPlatoDesc" placeholder="Detalle regional">
            </div>
            <div>
              <label>Precio (S/)</label>
              <input [(ngModel)]="nuevoPlatoPrecio" type="number" min="0.5" step="0.5">
            </div>
            <div class="align-end">
              <button class="btn-primary full-width" (click)="agregarPlato()">Guardar Plato</button>
            </div>
          </div>
        </section>

        <!-- EDITOR DE COMANDA ACTIVA -->
        <section *ngIf="pedidoEditando" class="panel edit-panel no-print">
          <div class="panel-header-flex">
            <h3 class="panel-title">Editando Comanda #{{ pedidoEditando.id }}</h3>
            <button class="btn-outline-dark" (click)="cancelarEdicion()">Cancelar</button>
          </div>
          <div class="grid-form">
            <div>
              <label>Plato</label>
              <select [(ngModel)]="editPlatoId">
                <option *ngFor="let p of platos" [ngValue]="p.id">
                  {{ p.nombre }} — S/ {{ p.precio | number:'1.2-2' }}
                </option>
              </select>
            </div>
            <div>
              <label>Cantidad</label>
              <input [(ngModel)]="editCantidad" type="number" min="1" step="1">
            </div>
            <div>
              <label>N° de Mesa</label>
              <input [(ngModel)]="editMesa" type="number" min="1" step="1">
            </div>
            <div>
              <label>Cliente</label>
              <input [(ngModel)]="editCliente">
            </div>
            <div>
              <label>Categoría de Pago</label>
              <select [(ngModel)]="editMedioPago">
                <option value="EFECTIVO">EFECTIVO</option>
                <option value="BILLETERA">BILLETERA</option>
                <option value="TARJETA">TARJETA</option>
              </select>
            </div>
            <div>
              <label>Detalle de Pago</label>
              <input [(ngModel)]="editDetallePago" placeholder="Yape, Plin, Visa, etc.">
            </div>
            <div>
              <label>Estado Cocina</label>
              <select [(ngModel)]="editEstado">
                <option value="PENDIENTE">PENDIENTE</option>
                <option value="EN_PREPARACION">EN_PREPARACION</option>
                <option value="LISTO">LISTO</option>
                <option value="ENTREGADO">ENTREGADO</option>
              </select>
            </div>
            <div class="align-end">
              <button class="btn-gold full-width" (click)="guardarEdicion()">Guardar Cambios y Boleta</button>
            </div>
          </div>
        </section>

        <!-- LISTADO DE COMANDAS -->
        <section class="panel no-print">
          <h3 class="panel-title">Pedidos y Comprobantes</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Mesa / Cliente</th>
                  <th>Detalle de Comanda</th>
                  <th>Pago</th>
                  <th>Estado</th>
                  <th>Total</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let ped of pedidos">
                  <td>#{{ ped.id }}</td>
                  <td>
                    <strong>Mesa {{ ped.mesa ?? 1 }}</strong>
                    <div class="small-muted">{{ ped.cliente || 'Público general' }}</div>
                  </td>
                  <td>{{ ped.platoNombre }} <strong>x{{ ped.cantidad }}</strong></td>
                  <td>
                    <span class="badge-pago">{{ pagoMeta[ped.id] ? pagoMeta[ped.id].medioPago : categoriaPago }}</span>
                    <div class="small-muted" *ngIf="pagoMeta[ped.id] && pagoMeta[ped.id].detallePago">{{ pagoMeta[ped.id].detallePago }}</div>
                  </td>
                  <td>
                    <select [ngModel]="ped.estado" (ngModelChange)="cambiarEstado(ped.id, $event)">
                      <option value="PENDIENTE">PENDIENTE</option>
                      <option value="EN_PREPARACION">EN_PREPARACION</option>
                      <option value="LISTO">LISTO</option>
                      <option value="ENTREGADO">ENTREGADO</option>
                    </select>
                  </td>
                  <td><strong>S/ {{ ped.total | number:'1.2-2' }}</strong></td>
                  <td class="actions-cell">
                    <button class="btn-sm btn-cobalt" (click)="abrirEdicion(ped)">Editar</button>
                    <button class="btn-sm btn-gold" (click)="verBoleta(ped)">Boleta</button>
                  </td>
                </tr>
                <tr *ngIf="pedidos.length === 0">
                  <td colspan="7" class="empty-row">Aún no hay comandas registradas.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- BOLETA IMPRIMIBLE -->
        <section *ngIf="pedidoSeleccionadoBoleta" class="boleta-box">
          <div class="boleta-header">
            <img
              src="assets/santo-supay.jpg"
              alt="Santo Supay"
              class="boleta-logo"
            />
            <h2>SANTO SUPAY</h2>
            <p>Sabor y Tradición Ayacuchana • Ayacucho, Perú</p>
            <p class="boleta-meta">BOLETA DE VENTA • COMANDA #{{ pedidoSeleccionadoBoleta.id }}</p>
          </div>
          <hr>
          <div class="boleta-info">
            <p><strong>Mesa:</strong> {{ pedidoSeleccionadoBoleta.mesa ?? 1 }}</p>
            <p><strong>Cliente:</strong> {{ pedidoSeleccionadoBoleta.cliente || 'Público general' }}</p>
            <p><strong>Estado:</strong> {{ pedidoSeleccionadoBoleta.estado }}</p>
            <p>
              <strong>Medio de Pago:</strong> {{ pagoMeta[pedidoSeleccionadoBoleta.id] ? pagoMeta[pedidoSeleccionadoBoleta.id].medioPago : categoriaPago }}
              <span *ngIf="pagoMeta[pedidoSeleccionadoBoleta.id] && pagoMeta[pedidoSeleccionadoBoleta.id].detallePago">
                ({{ pagoMeta[pedidoSeleccionadoBoleta.id].detallePago }})
              </span>
            </p>
          </div>
          <hr>
          <div class="boleta-item">
            <span>{{ pedidoSeleccionadoBoleta.cantidad }} x {{ pedidoSeleccionadoBoleta.platoNombre }}</span>
            <span>S/ {{ pedidoSeleccionadoBoleta.total | number:'1.2-2' }}</span>
          </div>
          <hr>
          <div class="boleta-total">
            <strong>TOTAL A PAGAR</strong>
            <strong>S/ {{ pedidoSeleccionadoBoleta.total | number:'1.2-2' }}</strong>
          </div>
          <p class="boleta-thanks">¡Gracias por su preferencia! • Ayacucho</p>
          <div class="boleta-actions no-print">
            <button class="btn-primary" (click)="imprimirBoleta()">Imprimir Boleta</button>
            <button class="btn-outline-dark" (click)="pedidoSeleccionadoBoleta = null">Cerrar</button>
          </div>
        </section>
      </main>
    </div>
  `,
  styles: [`
    :host {
      --rojo: #9e1b20;
      --cobalto: #123566;
      --oro: #e0a428;
      --crema: #fbf7f0;
      --borde: #e5d8c3;
      --texto: #1e1b18;
      display: block;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: var(--crema);
      color: var(--texto);
      min-height: 100vh;
    }
    .pos-shell { max-width: 1180px; margin: 0 auto; padding: 18px; }
    .banner {
      background: linear-gradient(120deg, var(--rojo), var(--cobalto));
      color: #fff;
      padding: 14px 20px;
      border-radius: 14px;
      border-bottom: 4px solid var(--oro);
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 12px;
      flex-wrap: wrap;
    }
    .banner-brand { display: flex; align-items: center; gap: 14px; }
    .logo-oficial {
      width: 118px;
      height: 58px;
      object-fit: cover;
      border-radius: 10px;
      border: 2px solid var(--oro);
      background: #123566;
    }
    .login-logo {
      width: 100%;
      max-height: 165px;
      object-fit: cover;
      border-radius: 10px;
      border: 2px solid var(--oro);
      margin-bottom: 14px;
    }
    .boleta-logo {
      width: 150px;
      height: 74px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid var(--oro);
      margin: 0 auto 8px;
      display: block;
    }
    h1 { margin: 0; font-size: 24px; letter-spacing: 0.8px; }
    .subtitle { margin: 2px 0 0; font-size: 13px; opacity: 0.92; }
    .banner-status { display: flex; align-items: center; gap: 10px; }
    .pill-gold {
      background: rgba(224, 164, 40, 0.22);
      border: 1px solid var(--oro);
      color: #fff;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
    }
    .login-card {
      max-width: 400px; margin: 30px auto; background: #fff;
      padding: 22px; border-radius: 14px; border: 1px solid var(--borde);
      box-shadow: 0 8px 24px rgba(18, 53, 102, 0.08);
    }
    .stack-form { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
    .pos-grid { display: flex; flex-direction: column; gap: 18px; }
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .kpi-card {
      background: #fff; border: 1px solid var(--borde); border-left: 5px solid var(--cobalto);
      border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px;
    }
    .kpi-label { font-size: 12px; color: #5c534a; text-transform: uppercase; font-weight: 600; }
    .kpi-value { font-size: 22px; color: var(--rojo); }
    .panel {
      background: #fff; border: 1px solid var(--borde); border-radius: 14px;
      padding: 18px 20px; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.03);
    }
    .edit-panel { border: 2px solid var(--oro); background: #fffdf8; }
    .panel-header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .panel-title { margin: 0 0 14px; color: var(--cobalto); font-size: 16px; font-weight: 700; }
    .grid-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; color: #3c352f; }
    input, select {
      width: 100%; box-sizing: border-box; padding: 9px 11px;
      border-radius: 8px; border: 1px solid #cbbba0; background: #fff; font-size: 14px;
    }
    input:focus, select:focus { outline: 2px solid var(--cobalto); border-color: var(--cobalto); }
    .align-end { display: flex; align-items: flex-end; }
    .full-width { width: 100%; }
    button { cursor: pointer; border: none; border-radius: 8px; font-weight: 600; transition: opacity 0.15s ease; }
    button:hover { opacity: 0.92; }
    .btn-primary { background: var(--rojo); color: #fff; padding: 10px 16px; }
    .btn-gold { background: var(--oro); color: var(--cobalto); padding: 10px 16px; }
    .btn-cobalt { background: var(--cobalto); color: #fff; }
    .btn-outline { background: transparent; border: 1px solid rgba(255,255,255,0.65); color: #fff; padding: 7px 13px; }
    .btn-outline-dark { background: transparent; border: 1px solid #9e8f76; color: #3c352f; padding: 6px 12px; }
    .btn-sm { padding: 6px 10px; font-size: 12px; }
    .actions-cell { display: flex; gap: 6px; flex-wrap: wrap; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #efe6d8; font-size: 14px; }
    th { background: #f8f2e7; color: var(--cobalto); font-weight: 700; }
    .small-muted { font-size: 12px; color: #6c6258; }
    .badge-pago { background: #eef2f8; color: var(--cobalto); padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; }
    .empty-row { text-align: center; color: #756b60; padding: 20px; }
    .error-text { color: var(--rojo); font-size: 13px; margin: 4px 0 0; }
    .muted { color: #6c6258; font-size: 14px; }
    .boleta-box {
      max-width: 380px; margin: 10px auto; background: #fff;
      border: 2px dashed var(--cobalto); border-radius: 12px; padding: 20px;
    }
    .boleta-header { text-align: center; }
    .boleta-header h2 { margin: 0; color: var(--rojo); }
    .boleta-header p { margin: 3px 0; font-size: 13px; }
    .boleta-meta { font-weight: 700; color: var(--cobalto); }
    .boleta-info p { margin: 4px 0; font-size: 13px; }
    .boleta-item, .boleta-total { display: flex; justify-content: space-between; font-size: 14px; margin: 6px 0; }
    .boleta-total { font-size: 16px; color: var(--rojo); }
    .boleta-thanks { text-align: center; font-size: 12px; color: #5c534a; margin-top: 12px; }
    .boleta-actions { display: flex; gap: 10px; justify-content: center; margin-top: 14px; }
    hr { border: none; border-top: 1px dashed #d3c6b0; margin: 12px 0; }
    @media print {
      .no-print { display: none !important; }
      body, .pos-shell { background: #fff !important; padding: 0 !important; margin: 0 !important; }
      .boleta-box { border: none !important; max-width: 100% !important; margin: 0 !important; padding: 10px !important; }
    }
  `]
})
export class AppComponent implements OnInit {
  private api = 'http://localhost:8080/api';

  token: string | null = localStorage.getItem('ss_token');
  usuario = '';
  password = '';
  errorMsg = '';

  platos: any[] = [];
  pedidos: any[] = [];
  totalVentas = 0;
  pagoMeta: Record<number, { medioPago: string; detallePago: string }> = {};

  platoIdSeleccionado: number | null = null;
  cantidad = 1;
  mesa = 1;
  cliente = '';
  categoriaPago = 'BILLETERA';
  detallePago = 'Yape';

  nuevoPlatoNombre = '';
  nuevoPlatoDesc = '';
  nuevoPlatoPrecio = 25;

  pedidoEditando: any = null;
  editPlatoId: number | null = null;
  editCantidad = 1;
  editMesa = 1;
  editCliente = '';
  editMedioPago = 'EFECTIVO';
  editDetallePago = '';
  editEstado = 'PENDIENTE';

  pedidoSeleccionadoBoleta: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    if (this.token) {
      this.cargarDatos();
    }
  }

  private headers() {
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${this.token}`
      })
    };
  }

  login() {
    this.errorMsg = '';
    this.http.post<any>(`${this.api}/auth/login`, {
      username: this.usuario,
      password: this.password
    }).subscribe({
      next: (res) => {
        this.token = res.token;
        localStorage.setItem('ss_token', res.token);
        this.usuario = '';
        this.password = '';
        this.cargarDatos();
      },
      error: () => {
        this.errorMsg = 'Usuario o contraseña incorrectos.';
      }
    });
  }

  cerrarSesion() {
    this.token = null;
    localStorage.removeItem('ss_token');
    this.pedidoEditando = null;
    this.pedidoSeleccionadoBoleta = null;
  }

  onCategoriaChange() {
    if (this.categoriaPago === 'BILLETERA') {
      this.detallePago = 'Yape';
    } else if (this.categoriaPago === 'TARJETA') {
      this.detallePago = 'Visa';
    } else {
      this.detallePago = 'Efectivo S/';
    }
  }

  cargarDatos() {
    this.http.get<any[]>(`${this.api}/platos`, this.headers()).subscribe((data) => {
      this.platos = data || [];
      if (this.platos.length > 0 && this.platoIdSeleccionado === null) {
        this.platoIdSeleccionado = this.platos[0].id;
      }
    });

    this.http.get<any[]>(`${this.api}/pedidos`, this.headers()).subscribe((data) => {
      this.pedidos = data || [];
      this.totalVentas = this.pedidos.reduce((acc, item) => acc + Number(item.total || 0), 0);

      if (this.pedidoSeleccionadoBoleta) {
        const refrescado = this.pedidos.find((p) => p.id === this.pedidoSeleccionadoBoleta.id);
        if (refrescado) {
          this.pedidoSeleccionadoBoleta = refrescado;
        }
      }
    });
  }

  crearPedido() {
    if (!this.platoIdSeleccionado || this.cantidad < 1) return;

    const platoSel = this.platos.find((p) => p.id === this.platoIdSeleccionado);
    const payload = {
      mesa: Number(this.mesa) || 1,
      cliente: this.cliente || 'Público general',
      platoNombre: platoSel?.nombre || 'Plato Ayacuchano',
      cantidad: Number(this.cantidad),
      estado: 'PENDIENTE'
    };

    const medioActual = this.categoriaPago;
    const detalleActual = this.detallePago;

    this.http.post<any>(`${this.api}/pedidos?platoId=${this.platoIdSeleccionado}`, payload, this.headers())
      .subscribe((creado) => {
        if (creado?.id != null) {
          this.pagoMeta[creado.id] = { medioPago: medioActual, detallePago: detalleActual };
        }
        this.cantidad = 1;
        this.cliente = '';
        this.pedidoSeleccionadoBoleta = creado;
        this.cargarDatos();
      });
  }

  agregarPlato() {
    const nombre = this.nuevoPlatoNombre.trim();
    const precio = Number(this.nuevoPlatoPrecio);
    if (!nombre || isNaN(precio) || precio <= 0) return;

    this.http.post<any>(`${this.api}/platos`, {
      nombre,
      descripcion: this.nuevoPlatoDesc.trim() || 'Especialidad regional Santo Supay',
      precio,
      disponible: true
    }, this.headers()).subscribe((creado) => {
      this.nuevoPlatoNombre = '';
      this.nuevoPlatoDesc = '';
      this.nuevoPlatoPrecio = 25;
      this.platoIdSeleccionado = creado.id;
      this.cargarDatos();
    });
  }

  abrirEdicion(pedido: any) {
    this.pedidoEditando = { ...pedido };
    const coincidente = this.platos.find((p) => p.nombre === pedido.platoNombre);
    this.editPlatoId = coincidente?.id ?? (this.platos[0]?.id ?? null);
    this.editCantidad = pedido.cantidad ?? 1;
    this.editMesa = pedido.mesa ?? 1;
    this.editCliente = pedido.cliente ?? '';
    this.editMedioPago = this.pagoMeta[pedido.id]?.medioPago ?? 'EFECTIVO';
    this.editDetallePago = this.pagoMeta[pedido.id]?.detallePago ?? '';
    this.editEstado = pedido.estado ?? 'PENDIENTE';
  }

  cancelarEdicion() {
    this.pedidoEditando = null;
  }

  guardarEdicion() {
    if (!this.pedidoEditando?.id || this.editCantidad < 1) return;

    const platoSel = this.platos.find((p) => p.id === this.editPlatoId);
    const params = this.editPlatoId ? `?platoId=${this.editPlatoId}` : '';
    const payload = {
      mesa: Number(this.editMesa) || 1,
      cliente: this.editCliente || 'Público general',
      platoNombre: platoSel?.nombre || this.pedidoEditando.platoNombre,
      cantidad: Number(this.editCantidad),
      estado: this.editEstado
    };

    const medioEdit = this.editMedioPago;
    const detalleEdit = this.editDetallePago;
    const idEdit = this.pedidoEditando.id;

    this.http.put<any>(`${this.api}/pedidos/${idEdit}${params}`, payload, this.headers())
      .subscribe((actualizado) => {
        this.pagoMeta[idEdit] = { medioPago: medioEdit, detallePago: detalleEdit };
        this.pedidoEditando = null;
        this.pedidoSeleccionadoBoleta = actualizado;
        this.cargarDatos();
      });
  }

  cambiarEstado(id: number, estado: string) {
    this.http.patch<any>(`${this.api}/pedidos/${id}/estado?estado=${encodeURIComponent(estado)}`, {}, this.headers())
      .subscribe(() => this.cargarDatos());
  }

  verBoleta(pedido: any) {
    this.pedidoSeleccionadoBoleta = pedido;
  }

  imprimirBoleta() {
    window.print();
  }
}