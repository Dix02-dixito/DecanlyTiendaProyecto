import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { Pedido, Cliente, Linea } from '../models/pedido';
@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  pedidos() {
    return firstValueFrom(this.http.get<Pedido[]>('/api/pedidos'));
  }
  pagar(datos: Cliente, detalles: Linea[]) {
    return firstValueFrom(this.http.post<Pedido>('/api/pedidos', { ...datos, detalles }));
  }
  estado(id: number, estado: string) {
    return firstValueFrom(this.http.put('/api/pedidos/' + id, { estado }));
  }
  eliminarPedido(id: number) {
    return firstValueFrom(this.http.delete('/api/pedidos/' + id));
  }
}
