import { Injectable, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { PedidoService } from './pedido.service';
import { SesionService } from './sesion.service';
import { Producto } from '../models/producto';
import { Articulo, perfume } from '../models/articulo';

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private pedidos = inject(PedidoService);
  private sesion = inject(SesionService);
  private productos: Producto[] = [];
  readonly abrir = new Subject<boolean>();
  items: { articulo: Articulo; cantidad: number }[] = [];
  datos = { cliente: '', telefono: '', direccion: '' };
  pagando = false;
  aviso = '';
  enlace = '';

  restaurar(productos: Producto[], packs: Articulo[]) {
    this.productos = productos;
    const articulos = [...productos.map(perfume), ...packs];
    this.items = [];
    const guardados: [string, number][] = JSON.parse(sessionStorage.getItem('bolsa') || '[]');
    for (const [clave, n] of guardados) {
      const a = articulos.find((x) => x.clave === String(clave));
      if (a && Number.isInteger(n) && n > 0) {
        const cantidad = Math.min(n, this.disponible(a));
        if (cantidad) this.items.push({ articulo: a, cantidad });
      }
    }
    this.recordar();
  }
  private recordar() {
    sessionStorage.setItem(
      'bolsa',
      JSON.stringify(this.items.map((i) => [i.articulo.clave, i.cantidad])),
    );
  }
  agregar(a: Articulo, comprar = false) {
    if (this.pagando || this.disponible(a) < 1) return;
    this.cambiar(a, 1);
    this.abrir.next(comprar);
  }
  get unidades() {
    return this.items.reduce((s, i) => s + i.cantidad, 0);
  }
  get total() {
    return (
      this.items.reduce((s, i) => s + Math.round(i.articulo.precio * 100) * i.cantidad, 0) / 100
    );
  }
  disponible(a: Articulo) {
    return Math.min(
      ...a.productos.map(
        (p) =>
          (this.productos.find((x) => x.id === p.id)?.stock ?? p.stock) -
          this.items.reduce(
            (s, i) => s + (i.articulo.productos.some((x) => x.id === p.id) ? i.cantidad : 0),
            0,
          ),
      ),
    );
  }
  cambiar(a: Articulo, delta: number) {
    if (this.pagando || !delta || delta > this.disponible(a)) return;
    const item = this.items.find((i) => i.articulo.clave === a.clave);
    if (item) {
      item.cantidad += delta;
      if (item.cantidad <= 0) this.items = this.items.filter((i) => i !== item);
    } else if (delta > 0) this.items.push({ articulo: a, cantidad: delta });
    this.aviso = this.enlace = '';
    this.recordar();
  }
  vaciar() {
    if (this.pagando) return;
    this.items = [];
    this.aviso = this.enlace = '';
    this.recordar();
  }
  async pagar() {
    if (this.pagando || !this.items.length) return;
    const datos = {
      cliente: this.datos.cliente.trim(),
      telefono: this.datos.telefono.replace(/[\s-]/g, ''),
      direccion: this.datos.direccion.trim(),
    };
    if (!datos.cliente || !datos.direccion || !/^\+?\d{7,15}$/.test(datos.telefono)) {
      this.aviso = 'Completa el nombre, un número válido y la dirección.';
      return;
    }
    this.pagando = true;
    this.aviso = '';
    const detalles = this.items.map(({ articulo: a, cantidad }) => ({
      ids: a.productos.map((p) => p.id),
      packId: a.packId,
      pack: a.ocasion ? a.nombre : undefined,
      cantidad,
      precio: a.precio,
    }));
    const ventana = window.open('about:blank', '_blank');
    if (ventana) ventana.opener = null;
    try {
      await this.sesion.csrf();
      const pedido = await this.pedidos.pagar(datos, detalles);
      const lineas = this.items.map(({ articulo: a, cantidad }) => {
        const descripcion = a.ocasion
          ? 'Pack ' + a.nombre + ' (-10%) · ' + a.productos.map((p) => p.nombre).join(', ')
          : a.nombre;
        return (
          cantidad +
          ' × ' +
          descripcion +
          ' · S/ ' +
          a.precio.toFixed(2) +
          ' c/u = S/ ' +
          (a.precio * cantidad).toFixed(2)
        );
      });
      const mensaje = [
        'Hola Decanly, mi pedido es el #' + pedido.id,
        'Nombre: ' + datos.cliente,
        'Teléfono: ' + datos.telefono,
        'Dirección: ' + datos.direccion,
        '',
        'Decants de 5 ml',
        ...lineas,
        'Total: S/ ' + pedido.total.toFixed(2),
      ].join('\n');
      this.enlace = 'https://wa.me/51941247056?text=' + encodeURIComponent(mensaje);
      for (const i of this.items)
        for (const p of i.articulo.productos) {
          const almacen = this.productos.find((x) => x.id === p.id);
          if (almacen) almacen.stock -= i.cantidad;
        }
      this.items = [];
      this.recordar();
      this.datos = { cliente: '', telefono: '', direccion: '' };
      this.aviso =
        'Pedido #' + pedido.id + ' registrado. Confirma el envío del mensaje en WhatsApp.';
      if (ventana && !ventana.closed) ventana.location.replace(this.enlace);
    } catch (e: any) {
      ventana?.close();
      this.aviso =
        e.status === 409
          ? 'Cambió el precio, el stock o el contenido de un pack. Actualiza la página y revisa el carrito.'
          : 'No se pudo confirmar el pedido. Verifica antes de intentarlo otra vez.';
    } finally {
      this.pagando = false;
    }
  }
}
