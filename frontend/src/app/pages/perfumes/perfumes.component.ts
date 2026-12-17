import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto.service';
import { TiendaService } from '../../services/tienda.service';
import { Producto } from '../../models/producto';

import { BuscadorComponent } from '../../components/buscador/buscador.component';
import { coincidePerfume } from '../../components/buscador/busqueda';

@Component({
  selector: 'app-perfumes',
  standalone: true,
  imports: [BuscadorComponent, RouterLink],
  templateUrl: './perfumes.component.html',
  styleUrl: './perfumes.component.css',
})
export class PerfumesComponent implements OnInit {
  private api = inject(ProductoService);
  private tienda = inject(TiendaService);
  productos: Producto[] = [];
  texto = '';

  get filtrados() {
    return this.productos.filter((p) => coincidePerfume(this.texto, p));
  }

  ocupado = false;
  mensaje = '';
  ngOnInit() {
    this.api.getProductos().subscribe({
      next: (lista) => (this.productos = lista),
      error: () => (this.mensaje = 'No se pudieron cargar los perfumes.'),
    });
  }
  borrar(p: Producto) {
    if (!confirm('¿Eliminar ' + p.nombre + '?')) return;
    this.ocupado = true;
    this.api.eliminarProducto(p.id).subscribe({
      next: () => {
        this.productos = this.productos.filter((x) => x.id !== p.id);
        this.tienda.actualizar();
        this.ocupado = false;
        this.mensaje = 'Producto eliminado.';
      },
      error: (e) => {
        this.ocupado = false;
        this.mensaje =
          e.status === 409
            ? 'Este perfume forma parte de un pack. Retíralo primero en Promociones → Gestionar packs.'
            : 'No se pudo eliminar el producto.';
      },
    });
  }
}
