import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export type EstadoCocina = 'PENDIENTE' | 'EN_PREPARACION' | 'LISTO';

export interface PedidoPOS {
  id?: number;
  platoNombre: string;
  precioUnitario: number;
  cantidad: number;
  mesa: number;
  cliente?: string;
  categoriaPago: string;
  medioPago: string;
  total: number;
  estadoPago?: 'PENDIENTE' | 'PAGADO';
  estadoCocina?: EstadoCocina;
  creadoEn?: string;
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

  obtenerPedidos(page = 0, size = 20): Observable<PageResponse<PedidoPOS>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<PedidoPOS>>(this.apiUrl, { params });
  }

  obtenerComandasCocina(page = 0, size = 20): Observable<PageResponse<PedidoPOS>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<PedidoPOS>>(`${this.apiUrl}/cocina`, { params });
  }

  registrarPedido(pedido: PedidoPOS): Observable<PedidoPOS> {
    return this.http.post<PedidoPOS>(this.apiUrl, {
      ...pedido,
      estadoPago: pedido.estadoPago ?? 'PENDIENTE',
      estadoCocina: 'PENDIENTE'
    });
  }

  cambiarEstadoCocina(id: number, estadoCocina: EstadoCocina): Observable<PedidoPOS> {
    return this.http.patch<PedidoPOS>(`${this.apiUrl}/${id}/estado-cocina`, { estadoCocina });
  }
}