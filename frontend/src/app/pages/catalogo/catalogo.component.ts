import { Component, inject, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductoService } from '../../services/producto.service';
import { TiendaService } from '../../services/tienda.service';
import { Opcion } from '../../models/producto';
import { TarjetaComponent } from '../../components/tarjeta/tarjeta.component';

import { BuscadorComponent } from '../../components/buscador/buscador.component';
import { coincidePerfume } from '../../components/buscador/busqueda';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [BuscadorComponent, TarjetaComponent],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.css',
})
export class CatalogoComponent implements OnInit {
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  private catalogo = inject(ProductoService);
  readonly tienda = inject(TiendaService);
  categorias: Opcion[] = [];
  categoria = 0;
  texto = '';
  marca = '';
  aroma = '';
  private solicitada = 1;
  error = '';

  constructor() {
    this.ruta.queryParamMap.pipe(takeUntilDestroyed()).subscribe((q) => {
      this.categoria = Number(q.get('categoria')) || 0;
      this.texto = q.get('q') || '';
      this.marca = q.get('marca') || '';
      this.aroma = q.get('aroma') || '';
      this.solicitada = Number(q.get('pagina')) || 1;
    });
  }
  ngOnInit() {
    this.catalogo.categorias().subscribe({
      next: (categorias) => (this.categorias = categorias),
      error: () => (this.error = 'No se pudieron cargar las categorías.'),
    });
  }
  get pagina() {
    return Number.isSafeInteger(this.solicitada)
      ? Math.max(1, Math.min(this.solicitada, this.paginas))
      : 1;
  }
  get visibles() {
    const familias: Record<string, string[]> = {
      Verano: ['Frescos'],
      Invierno: ['Dulces', 'Amaderados'],
      Dulce: ['Dulces'],
      Amaderado: ['Amaderados'],
    };
    return this.tienda.listado.filter(
      (p) =>
        (!this.categoria || p.categoria.id === this.categoria) &&
        (!this.marca || this.marca === p.ficha.marca) &&
        (!this.aroma || familias[this.aroma]?.includes?.(p.categoria.nombre)) &&
        coincidePerfume(this.texto, p),
    );
  }
  get paginas() {
    return Math.ceil(this.visibles.length / 12);
  }

  filtrar(id: number) {
    this.router.navigate(['/catalogo'], {
      queryParams: { categoria: id || null, q: id ? this.texto || null : null },
    });
  }
  buscar(texto: string) {
    this.router.navigate([], {
      relativeTo: this.ruta,
      queryParams: { q: texto || null, pagina: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
  ir(pagina: number) {
    this.router.navigate([], {
      relativeTo: this.ruta,
      queryParams: { pagina },
      queryParamsHandling: 'merge',
    });
  }
}