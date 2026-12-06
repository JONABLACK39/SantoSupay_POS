import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export type EstadoCocina = 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO';
export type EstadoPago = 'PENDIENTE' | 'PAGADO';
export type EstadoMesa = 'DISPONIBLE' | 'OCUPADA' | 'RESERVADA';

export interface ItemComanda {
  platoNombre: string;
  precioUnitario: number;
  cantidad: number;
  subtotal: number;
}

export interface BoletaPago {
  numeroBoleta: string;
  fechaEmision: string;
  mesa: number;
  cliente: string;
  medioPago: string;
  categoriaPago: string;
  items: ItemComanda[];
  total: number;
}

export interface PedidoPOS {
  id?: number;
  platoNombre: string;
  precioUnitario: number;
  cantidad: number;
  items?: ItemComanda[];
  mesa: number;
  cliente?: string;
  categoriaPago: string;
  medioPago: string;
  total: number;
  estadoPago?: EstadoPago;
  estadoCocina?: EstadoCocina;
  creadoEn?: string;
  boleta?: BoletaPago;
}

export interface MesaEstado {
  numero: number;
  estado: EstadoMesa;
  reservaNombre?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Injectable({
  providedIn: 'root'
})
export class PosService {
  private readonly apiUrl = 'http://localhost:8080/api/pedidos';

  constructor(private http: HttpClient) {}

  obtenerPedidos(page = 0, size = 50): Observable<PageResponse<PedidoPOS>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<PedidoPOS>>(this.apiUrl, { params });
  }

  registrarPedido(pedido: PedidoPOS): Observable<PedidoPOS> {
    return this.http.post<PedidoPOS>(this.apiUrl, {
      ...pedido,
      estadoPago: pedido.estadoPago ?? 'PENDIENTE',
      estadoCocina: pedido.estadoCocina ?? 'PENDIENTE'
    });
  }

  actualizarPedido(pedido: PedidoPOS): Observable<PedidoPOS> {
    if (!pedido.id) {
      return of(pedido);
    }
    return this.http.put<PedidoPOS>(`${this.apiUrl}/${pedido.id}`, pedido).pipe(
      catchError(() => of(pedido))
    );
  }

  cambiarEstadoCocina(id: number, estadoCocina: EstadoCocina): Observable<PedidoPOS> {
    return this.http.patch<PedidoPOS>(`${this.apiUrl}/${id}/estado-cocina`, { estadoCocina }).pipe(
      catchError((err) => {
        throw err;
      })
    );
  }
}