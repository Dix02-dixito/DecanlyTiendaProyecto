import { Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter,RouterLink,RouterOutlet,RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Api,Producto,Opcion } from './api';
import { Admin } from './admin';

@Component({
  selector:'app-root',imports:[RouterLink,RouterOutlet,RouterLinkActive],
  template:`<header><a class="marca" routerLink="/">decanly<span>✳</span></a>
    <nav><a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{exact:true}">Tienda</a>
    <a routerLink="/admin" routerLinkActive="activo">Administración</a></nav></header>
    <main><router-outlet/></main>`
})
class App {}

@Component({imports:[FormsModule,CurrencyPipe],templateUrl:'tienda.html'})
class Tienda {
  api=inject(Api);
  productos:Producto[]=[];
  categorias:Opcion[]=[];
  categoria=0;
  texto='';
  error=false;
  bolsa=new Map<Producto,number>();
  abierta=false;
  async ngOnInit(){
    try { [this.productos,this.categorias]=await Promise.all([this.api.listar(),this.api.categorias()]); }
    catch { this.error=true; }
  }
  get visibles(){
    return this.productos.filter(p=>(!this.categoria || p.categoria.id===this.categoria)
      && p.nombre.toLowerCase().includes(this.texto.trim().toLowerCase()));
  }
  cambiar(p:Producto,delta:number){
    const cantidad=(this.bolsa.get(p)||0)+delta;
    if(cantidad<1) this.bolsa.delete(p);
    else if(cantidad<=p.stock) this.bolsa.set(p,cantidad);
  }
  get total(){ return Array.from(this.bolsa).reduce((s,[p,n])=>s+p.precio*n,0); }
}
bootstrapApplication(App,{providers:[provideHttpClient(),provideRouter([
  {path:'',component:Tienda},{path:'admin',component:Admin},{path:'**',redirectTo:''}
])]});
