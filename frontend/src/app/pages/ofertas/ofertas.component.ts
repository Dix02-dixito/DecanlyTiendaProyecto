import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ProductoService } from '../../services/producto.service';
import { TiendaService } from '../../services/tienda.service';
import { PromocionService } from '../../services/promocion.service';
import { Producto } from '../../models/producto';
import { Promocion } from '../../models/promocion';

import { BuscadorComponent } from '../../components/buscador/buscador.component';
import { coincide } from '../../components/buscador/busqueda';

@Component({
  selector: 'app-ofertas',
  standalone: true,
  imports: [BuscadorComponent, FormsModule, RouterLink],
  templateUrl: './ofertas.component.html',
  styleUrl: './ofertas.component.css',
})
export class OfertasComponent implements OnInit {
  private api = inject(PromocionService);
  private catalogo = inject(ProductoService);
  promociones: Promocion[] = [];
  productos: Producto[] = [];
  promo?: Promocion;
  texto = '';

  get filtradas() {
    return this.promociones.filter((promo) => {
      const p = this.productos.find((p) => p.id === promo.productoId);
      return coincide(this.texto, promo.nombre, p?.nombre, p?.ficha.marca, promo.porcentaje + '%');
    });
  }

  private async cargar() {
    [this.productos, this.promociones] = await Promise.all([
      firstValueFrom(this.catalogo.getProductos()),
      this.api.promociones(),
    ]);
  }
  nombre(id: number) {
    return this.productos.find((p) => p.id === id)?.nombre;
  }
  guardarPromo(p: Promocion) {
    return this.ejecutar(() => this.api.guardarPromo(p), 'Promoción guardada.');
  }
  quitarPromo(p: Promocion) {
    if (confirm('¿Eliminar ' + p.nombre + '?'))
      this.ejecutar(() => this.api.eliminarPromo(p.id!), 'Promoción eliminada.');
  }
  private tienda = inject(TiendaService);
  mensaje = '';
  ocupado = false;
  async ngOnInit() {
    try {
      await this.cargar();
    } catch {
      this.mensaje = 'No se pudo cargar esta sección.';
    }
  }
  async ejecutar(accion: () => Promise<unknown>, mensaje: string) {
    this.ocupado = true;
    try {
      await accion();
      this.promo = undefined;
      this.tienda.actualizar();
      await this.cargar();
      this.mensaje = mensaje;
    } catch (e: any) {
      this.mensaje =
        e.status === 409
          ? 'Este perfume ya tiene una promoción.'
          : 'No se pudo completar la operación.';
    } finally {
      this.ocupado = false;
    }
  }
}
