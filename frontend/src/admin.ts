import { Component,inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Api,Datos,Producto,Opcion,Promocion,Pedido } from './api';

@Component({imports:[FormsModule,DatePipe],templateUrl:'admin.html'})
export class Admin {
  api=inject(Api);
  usuario='';
  clave='';
  dentro=false;
  mensaje='';
  productos:Producto[]=[];
  categorias:Opcion[]=[];
  etiquetas:Opcion[]=[];
  id?:number;
  datos?:Datos;
  ocupado=false;
  seccion='Perfumes';
  promociones:Promocion[]=[];
  pedidos:Pedido[]=[];
  promo?:Promocion;

  async cambiar(seccion:string){
    this.seccion=seccion;
    this.datos=undefined;
    this.promo=undefined;
    this.mensaje='';
    try { await this.cargar(); }
    catch { this.mensaje='No se pudo cargar la sección. Vuelve a iniciar sesión.'; }
  }
  nombre(id:number){ return this.productos.find(p=>p.id===id)?.nombre; }
  guardarPromo(p:Promocion){
    return this.ejecutar(()=>this.api.guardarPromo(p),'Promoción guardada.');
  }
  quitarPromo(p:Promocion){
    if(confirm('¿Eliminar '+p.nombre+'?'))
      this.ejecutar(()=>this.api.eliminarPromo(p.id!),'Promoción eliminada.');
  }
  estado(p:Pedido,valor:string){
    this.ejecutar(()=>this.api.estado(p.id,valor),'Estado actualizado.');
  }
  quitarPedido(p:Pedido){
    const aviso=p.estado==='REGISTRADO'?' Se devolverán las unidades al inventario.':'';
    if(confirm('¿Eliminar pedido #'+p.id+'?'+aviso))
      this.ejecutar(()=>this.api.eliminarPedido(p.id),'Pedido eliminado.');
  }

  async ngOnInit(){
    try { await this.api.csrf(); await this.api.sesion(); await this.cargar(); }
    catch(e:any){ if(e.status!==401) this.mensaje='No se pudo conectar con la API.'; }
  }
  async cargar(){
    [this.productos,this.categorias,this.etiquetas]=await Promise.all([
      this.api.listar(),this.api.categorias(),this.api.etiquetas()]);
    if(this.seccion==='Promociones') this.promociones=await this.api.promociones();
    if(this.seccion==='Pedidos') this.pedidos=await this.api.pedidos();
    this.dentro=true;
  }
  async entrar(){
    try {
      await this.api.csrf();
      await this.api.login(this.usuario,this.clave);
      await this.api.csrf();
      this.mensaje='';
      await this.cargar();
    } catch(e:any){ this.mensaje=e.status===401?'Usuario o contraseña incorrectos.':'Error de conexión.'; }
    finally { this.clave=''; }
  }
  async salir(){
    try { await this.api.salir(); this.dentro=false; this.datos=undefined; this.promo=undefined; this.seccion='Perfumes'; this.mensaje=''; }
    catch { this.mensaje='No se pudo cerrar la sesión.'; }
  }
  abrir(p?:Producto){
    this.id=p?.id;
    this.mensaje='';
    this.datos=p?{nombre:p.nombre,precio:p.precio,stock:p.stock,categoriaId:p.categoria.id,
      etiquetaIds:p.etiquetas.map(e=>e.id),marca:p.ficha.marca||'',descripcion:p.ficha.descripcion,imagen:p.ficha.imagen}
      :{nombre:'',precio:1,stock:1,categoriaId:this.categorias[0].id,etiquetaIds:[],marca:'',descripcion:'',imagen:'/perfume-08.svg'};
  }
  marcar(id:number){
    const ids=this.datos!.etiquetaIds;
    if(ids.includes(id)) ids.splice(ids.indexOf(id),1);
    else ids.push(id);
  }
  async guardar(d:Datos){
    await this.ejecutar(()=>this.id?this.api.editar(this.id,d):this.api.crear(d),'Producto guardado.');
  }
  async borrar(p:Producto){
    if(confirm('¿Eliminar '+p.nombre+'?')) await this.ejecutar(()=>this.api.eliminar(p.id),'Producto eliminado.');
  }
  async ejecutar(accion:()=>Promise<unknown>,mensaje:string){
    this.ocupado=true;
    try {
      await accion();
      this.datos=undefined;
      this.promo=undefined;
      await this.cargar();
      this.mensaje=mensaje;
    } catch(e:any){
      if([401,403].includes(e.status)){
        this.dentro=false;
        this.mensaje='Vuelve a iniciar sesión.';
      } else if(e.status===409) this.mensaje='Este perfume ya tiene una promoción.';
      else this.mensaje='No se pudo completar la operación. Revisa los datos.';
    } finally { this.ocupado=false; }
  }
}
