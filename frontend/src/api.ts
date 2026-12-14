import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Opcion { id:number; nombre:string }
export interface Producto extends Opcion {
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
  csrf() { return firstValueFrom(this.http.get('/api/csrf')); }
  sesion() { return firstValueFrom(this.http.get('/api/sesion',{responseType:'text'})); }
  login(username:string,password:string) {
    return firstValueFrom(this.http.post('/api/login',new HttpParams({fromObject:{username,password}})));
  }
  salir() { return firstValueFrom(this.http.post('/api/logout',{})); }
}
