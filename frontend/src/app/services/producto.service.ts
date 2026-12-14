import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto, Datos, Opcion } from '../models/producto';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private url = '/api/productos';
  constructor(private http: HttpClient) {}

  getProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.url);
  }
  getProductoById(id: number): Observable<Producto> {
    return this.http.get<Producto>(this.url + '/' + id);
  }
  crearProducto(datos: Datos): Observable<Producto> {
    return this.http.post<Producto>(this.url, datos);
  }
  actualizarProducto(id: number, datos: Datos): Observable<Producto> {
    return this.http.put<Producto>(this.url + '/' + id, datos);
  }
  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(this.url + '/' + id);
  }
  categorias() {
    return this.http.get<Opcion[]>('/api/categorias');
  }
  etiquetas() {
    return this.http.get<Opcion[]>('/api/etiquetas');
  }
}
