import { Component, inject, ViewChild } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute,provideRouter,RouterLink,RouterOutlet,RouterLinkActive,withInMemoryScrolling } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe,NgTemplateOutlet } from '@angular/common';
import { Api,Producto,Opcion } from './api';
import { Admin } from './admin';
import { Carrito,Articulo,armarPacks,perfume } from './carrito';

@Component({selector:'app-root',imports:[RouterOutlet],template:'<router-outlet/>'})
class App {}

@Component({imports:[FormsModule,CurrencyPipe,NgTemplateOutlet,RouterLink,RouterLinkActive,Carrito],templateUrl:'tienda.html'})
class Tienda {
  private api=inject(Api);
  private ruta=inject(ActivatedRoute).snapshot;
  @ViewChild(Carrito) carrito!:Carrito;
  inicio=this.ruta.routeConfig?.path==='';
  catalogo=this.ruta.routeConfig?.path==='catalogo';
  productos:Producto[]=[];
  categorias:Opcion[]=[];
  packs:Articulo[]=[];
  destacados:Producto[]=[];
  nuevos:Producto[]=[];
  marcas:string[]=[];
  detalle?:Producto;
  categoria=0;
  marca=this.ruta.queryParamMap.get('marca')||'';
  aroma=this.ruta.queryParamMap.get('aroma')||'';
  texto='';
  pagina=1;
  posicion=0;
  error=false;
  cargando=true;
  perfume=perfume;
  aromas=['Verano','Invierno','Dulce','Amaderado'];
  banners=[
    {marca:'Valentino',titulo:'Una noche en Roma',imagen:'/perfume-08.svg'},
    {marca:'Xerjoff',titulo:'Un viaje al Mediterráneo',imagen:'/perfume-32.svg'},
    {marca:'Jean Paul Gaultier',titulo:'El aroma del atardecer',imagen:'/perfume-34.svg'}
  ];
  async ngOnInit(){
    try {
      const [productos,categorias,packs]=await Promise.all([this.api.listar(),this.api.categorias(),this.api.packs()]);
      this.productos=productos;
      this.categorias=categorias;
      this.packs=armarPacks(packs,productos);
      this.marcas=[...new Set(productos.map(p=>p.ficha.marca).filter(Boolean))].slice(0,5);
      const etiquetados=(tag:string)=>productos.filter(p=>p.etiquetas.some(e=>e.nombre===tag));
      this.destacados=etiquetados('Favorito');
      if(this.destacados.length<4) this.destacados=productos;
      this.nuevos=etiquetados('Nuevo').slice(0,4);
      if(this.nuevos.length<4) this.nuevos=productos.slice(0,4);
      this.carrito.restaurar([...productos.map(perfume),...this.packs]);
    } catch { this.error=true; }
    finally {this.cargando=false;}
  }
  get seleccion(){
    return [...this.destacados.slice(this.posicion),...this.destacados.slice(0,this.posicion)].slice(0,4);
  }
  mover(n:number){
    this.posicion=(this.posicion+n+this.destacados.length)%this.destacados.length;
  }
  get visibles(){
    const familias:Record<string,string[]>={Verano:['Frescos'],Invierno:['Dulces','Amaderados'],
      Dulce:['Dulces'],Amaderado:['Amaderados']};
    return this.productos.filter(p=>(!this.categoria || p.categoria.id===this.categoria)
      && (!this.marca || this.marca===p.ficha.marca)
      && (!this.aroma || familias[this.aroma]?.includes(p.categoria.nombre))
      && (p.nombre+' '+p.ficha.marca).toLowerCase().includes(this.texto.trim().toLowerCase()));
  }
  get paginas(){return Math.ceil(this.visibles.length/12);}
  filtrar(id:number){
    this.categoria=id;
    this.aroma=this.marca='';
    if(!id) this.texto='';
    this.pagina=1;
  }
  ir(n:number){
    this.pagina=n;
    document.getElementById('coleccion')?.scrollIntoView();
  }
  agregar(a:Articulo,comprar=false){
    this.carrito.cambiar(a,1);
    this.carrito.abrir(comprar);
  }
}
bootstrapApplication(App,{providers:[provideHttpClient(),provideRouter([
  {path:'',component:Tienda},{path:'catalogo',component:Tienda},{path:'promociones',component:Tienda},
  {path:'admin',component:Admin},{path:'**',redirectTo:''}
],withInMemoryScrolling({scrollPositionRestoration:'top'}))]});
