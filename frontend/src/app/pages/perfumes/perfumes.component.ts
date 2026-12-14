import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto.service';
import { TiendaService } from '../../services/tienda.service';
import { Producto } from '../../models/producto';

@Component({
  selector: 'app-perfumes',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './perfumes.component.html',
  styleUrl: './perfumes.component.css',
})
export class PerfumesComponent implements OnInit {
  private api = inject(ProductoService);
  private tienda = inject(TiendaService);
  productos: Producto[] = [];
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
      error: () => {
        this.ocupado = false;
        this.mensaje = 'No se pudo eliminar el producto.';
      },
    });
  }
}
