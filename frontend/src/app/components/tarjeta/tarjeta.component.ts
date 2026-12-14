import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { CarritoService } from '../../services/carrito.service';
import { Producto } from '../../models/producto';
import { perfume } from '../../models/articulo';

@Component({
  selector: 'app-tarjeta',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './tarjeta.component.html',
  styleUrl: './tarjeta.component.css',
})
export class TarjetaComponent {
  @Input({ required: true, alias: 'producto' }) p!: Producto;
  readonly carro = inject(CarritoService);
  readonly perfume = perfume;
}
