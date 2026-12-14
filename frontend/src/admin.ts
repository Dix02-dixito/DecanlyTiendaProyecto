import { Component,inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api,Datos,Producto,Opcion } from './api';

@Component({imports:[FormsModule],templateUrl:'admin.html'})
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

  async ngOnInit(){
    try { await this.api.csrf(); await this.api.sesion(); await this.cargar(); }
    catch(e:any){ if(e.status!==401) this.mensaje='No se pudo conectar con la API.'; }
  }
  async cargar(){
    [this.productos,this.categorias,this.etiquetas]=await Promise.all([
      this.api.listar(),this.api.categorias(),this.api.etiquetas()]);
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
    try { await this.api.salir(); this.dentro=false; this.datos=undefined; this.mensaje=''; }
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
      this.productos=await this.api.listar();
      this.mensaje=mensaje;
    } catch(e:any){
      if([401,403].includes(e.status)){
        this.dentro=false;
        this.mensaje='Vuelve a iniciar sesión.';
      } else this.mensaje='No se pudo completar la operación. Revisa los datos.';
    } finally { this.ocupado=false; }
  }
}
