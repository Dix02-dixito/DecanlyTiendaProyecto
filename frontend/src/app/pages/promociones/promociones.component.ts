import { TiendaService } from '../../services/tienda.service';
import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { CarritoService } from '../../services/carrito.service';

@Component({
  selector: 'app-promociones',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './promociones.component.html',
  styleUrl: './promociones.component.css',
})
export class PromocionesComponent {
  @Input() inicio = false;
  readonly tienda = inject(TiendaService);
  readonly carro = inject(CarritoService);
}
