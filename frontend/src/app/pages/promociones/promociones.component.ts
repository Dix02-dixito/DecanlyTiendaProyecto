import { TiendaService } from '../../services/tienda.service';
import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { CarritoService } from '../../services/carrito.service';

import { BuscadorComponent } from '../../components/buscador/buscador.component';
import { coincidePack } from '../../components/buscador/busqueda';

@Component({
  selector: 'app-promociones',
  standalone: true,
  imports: [BuscadorComponent, CurrencyPipe, RouterLink],
  templateUrl: './promociones.component.html',
  styleUrl: './promociones.component.css',
})
export class PromocionesComponent {
  @Input() inicio = false;
  @Input() texto = '';

  get visibles() {
    if (this.inicio && !this.texto.trim()) return this.tienda.packs.slice(0, 4);
    return this.tienda.packs.filter((pack) => coincidePack(this.texto, pack));
  }

  readonly tienda = inject(TiendaService);
  readonly carro = inject(CarritoService);
}
