import { Component, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap, catchError, of } from 'rxjs';
import { ProductoService } from '../../services/producto.service';
import { CarritoService } from '../../services/carrito.service';
import { Producto } from '../../models/producto';
import { perfume } from '../../models/articulo';

@Component({
  selector: 'app-detalle',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './detalle.component.html',
  styleUrl: './detalle.component.css',
})
export class DetalleComponent {
  readonly carro = inject(CarritoService);
  readonly perfume = perfume;
  producto?: Producto;
  mensaje = 'Cargando perfume…';
  constructor(ruta: ActivatedRoute, api: ProductoService) {
    ruta.paramMap
      .pipe(
        switchMap((params) => {
          this.producto = undefined;
          this.mensaje = 'Cargando perfume…';
          const id = Number(params.get('id'));
          if (!Number.isSafeInteger(id) || id < 1) return of(null);
          return api.getProductoById(id).pipe(
            catchError((error) => {
              if (error.status !== 404) this.mensaje = 'No se pudo consultar el perfume.';
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((p) => {
        if (p) this.producto = p;
        else if (this.mensaje === 'Cargando perfume…') this.mensaje = 'Perfume no encontrado.';
      });
  }
}
