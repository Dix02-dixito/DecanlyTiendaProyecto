import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Producto } from '../models/producto';
import { Articulo, armarPacks } from '../models/articulo';
import { ProductoService } from './producto.service';
import { PromocionService } from './promocion.service';
import { CarritoService } from './carrito.service';

// Las páginas públicas comparten el inventario y los precios de la API.
@Injectable({ providedIn: 'root' })
export class TiendaService {
  private catalogo = inject(ProductoService);
  private promociones = inject(PromocionService);
  private carro = inject(CarritoService);
  listado: Producto[] = [];
  packs: Articulo[] = [];
  cargando = true;
  error = false;
  private version = 0;

  async actualizar() {
    const version = ++this.version;
    this.cargando = true;
    this.error = false;
    try {
      const [productos, packs] = await Promise.all([
        firstValueFrom(this.catalogo.getProductos()),
        this.promociones.packs(),
      ]);
      if (version !== this.version) return;
      this.listado = productos;
      this.packs = armarPacks(packs, productos);
      this.carro.restaurar(this.listado, this.packs);
    } catch {
      if (version === this.version) this.error = true;
    } finally {
      if (version === this.version) this.cargando = false;
    }
  }
}
