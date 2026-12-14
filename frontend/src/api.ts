import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Opcion { id:number; nombre:string }
export interface Promocion { id?:number; nombre:string; porcentaje:number; productoId:number }
export interface Pack { nombre:string; ocasion:string; perfumes:string[] }
export interface Cliente { cliente:string; telefono:string; direccion:string }
export interface Linea { ids:number[]; pack?:string; cantidad:number; precio:number }
export interface Pedido extends Cliente {
  id:number; fecha:string; estado:string; total:number;
  detalles:{productoId:number; nombre:string; pack?:string; cantidad:number; precio:number; subtotal:number}[];
}
export interface Producto extends Opcion {
  precioFinal:number; promocion:Promocion|null;
  precio:number; stock:number; categoria:Opcion; etiquetas:Opcion[];
  ficha:{ marca:string; descripcion:string; imagen:string};
}
export interface Datos {
  nombre:string; precio:number; stock:number; categoriaId:number; etiquetaIds:number[];
   marca:string; descripcion:string; imagen:string;
}

@Injectable({providedIn:'root'})
export class Api {
  private http = inject(HttpClient);
  private url = '/api/productos';
  listar() { return firstValueFrom(this.http.get<Producto[]>(this.url)); }
  categorias() { return firstValueFrom(this.http.get<Opcion[]>('/api/categorias')); }
  etiquetas() { return firstValueFrom(this.http.get<Opcion[]>('/api/etiquetas')); }
  crear(d:Datos) { return firstValueFrom(this.http.post<Producto>(this.url,d)); }
  editar(id:number,d:Datos) { return firstValueFrom(this.http.put<Producto>(this.url+'/'+id,d)); }
  eliminar(id:number) { return firstValueFrom(this.http.delete(this.url+'/'+id)); }
  promociones() { return firstValueFrom(this.http.get<Promocion[]>('/api/promociones')); }
  guardarPromo(p:Promocion) {
    return firstValueFrom(p.id ? this.http.put('/api/promociones/'+p.id,p)
      : this.http.post('/api/promociones',p));
  }
  eliminarPromo(id:number) { return firstValueFrom(this.http.delete('/api/promociones/'+id)); }
  pedidos() { return firstValueFrom(this.http.get<Pedido[]>('/api/pedidos')); }
  packs() { return firstValueFrom(this.http.get<Pack[]>('/api/packs')); }
  pagar(datos:Cliente,detalles:Linea[]) { return firstValueFrom(this.http.post<Pedido>('/api/pedidos',{...datos,detalles})); }
  estado(id:number,estado:string) { return firstValueFrom(this.http.put('/api/pedidos/'+id,{estado})); }
  eliminarPedido(id:number) { return firstValueFrom(this.http.delete('/api/pedidos/'+id)); }
  csrf() { return firstValueFrom(this.http.get('/api/csrf')); }
  sesion() { return firstValueFrom(this.http.get('/api/sesion',{responseType:'text'})); }
  login(username:string,password:string) {
    return firstValueFrom(this.http.post('/api/login',new HttpParams({fromObject:{username,password}})));
  }
  salir() { return firstValueFrom(this.http.post('/api/logout',{})); }
}
