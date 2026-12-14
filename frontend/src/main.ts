import { Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter,RouterLink,RouterOutlet,RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Api,Producto,Opcion } from './api';
import { Admin } from './admin';

@Component({
  selector:'app-root',imports:[RouterLink,RouterOutlet,RouterLinkActive],
  template:`<div class="anuncio">ENVÍOS A TODO EL PERÚ &nbsp; ✦ &nbsp; Envío gratis a partir de S/ 149</div><header><a class="marca" routerLink="/">DECANLY</a>
    <nav><a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{exact:true}">Inicio</a><a routerLink="/catalogo" routerLinkActive="activo">Catálogo</a>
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
  inicio=inject(Router).url.split('?')[0]==='/';
  banners=[
    {marca:'Valentino',titulo:'Una noche en Roma',imagen:'/perfume-08.svg'},
    {marca:'Xerjoff',titulo:'Un viaje al Mediterráneo',imagen:'/perfume-32.svg'},
    {marca:'Jean Paul Gaultier',titulo:'El aroma del atardecer',imagen:'/perfume-34.svg'}
  ];
  marca='';
  detalle?:Producto;
  get marcas(){
    return [...new Set(this.productos.filter(p=>p.ficha.marca)
      .map(p=>p.ficha.marca))];
  }
  elegir(marca:string){
    this.marca=marca;
    this.categoria=0;
    this.texto='';
    document.getElementById('coleccion')?.scrollIntoView();
  }
  bolsa=new Map<Producto,number>();
  recordar(){
    sessionStorage.setItem('bolsa',JSON.stringify([...this.bolsa].map(([p,n])=>[p.id,n])));
  }
  abierta=false;
  async ngOnInit(){
    try { [this.productos,this.categorias]=await Promise.all([this.api.listar(),this.api.categorias()]);
      const guardado=new Map<number,number>(JSON.parse(sessionStorage.getItem('bolsa')||'[]'));
      for(const p of this.productos){
        const n=Math.min(p.stock,guardado.get(p.id)||0);
        if(n>0) this.bolsa.set(p,n);
      }
    }
    catch { this.error=true; }
  }
  get visibles(){
    return this.productos.filter(p=>(!this.categoria || p.categoria.id===this.categoria)
      && (!this.marca || this.marca===p.ficha.marca)
      && (p.nombre+' '+p.ficha.marca).toLowerCase().includes(this.texto.trim().toLowerCase()));
  }
  cambiar(p:Producto,delta:number){
    if(this.pagando) return;
    this.aviso='';
    const cantidad=(this.bolsa.get(p)||0)+delta;
    if(cantidad<1) this.bolsa.delete(p);
    else if(cantidad<=p.stock) this.bolsa.set(p,cantidad);
    this.recordar();
  }
  pagando=false;
  aviso='';
  async pagar(){
    if(this.pagando || !this.bolsa.size) return;
    this.pagando=true;
    this.aviso='';
    const detalles=[...this.bolsa].map(([p,cantidad])=>({
      productoId:p.id,cantidad,precio:p.precioFinal
    }));
    try {
      await this.api.csrf();
      const pedido=await this.api.pagar(detalles);
      for(const [p,n] of this.bolsa) p.stock-=n;
      this.bolsa.clear();
      this.recordar();
      this.aviso='Pedido #'+pedido.id+' registrado por S/ '+pedido.total.toFixed(2)+'.';
    } catch(e:any){
      this.aviso=e.status===409 ? 'El precio o el stock cambió. Actualiza la página y revisa la bolsa.'
        : 'No se pudo confirmar el pedido. Verifica antes de volver a pagar.';
    } finally { this.pagando=false; }
  }
  get total(){ return Array.from(this.bolsa).reduce((s,[p,n])=>s+Math.round(p.precioFinal*100)*n,0)/100; }
}
bootstrapApplication(App,{providers:[provideHttpClient(),provideRouter([
  {path:'',component:Tienda},{path:'catalogo',component:Tienda},{path:'admin',component:Admin},{path:'**',redirectTo:''}
])]});
