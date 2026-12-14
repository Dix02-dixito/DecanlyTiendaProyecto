import { TiendaService } from '../../services/tienda.service';
import { Component, inject, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { CarritoService } from '../../services/carrito.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './carrito.component.html',
  styleUrl: './carrito.component.css',
})
export class CarritoComponent {
  readonly tienda = inject(TiendaService);
  readonly carro = inject(CarritoService);
  private router = inject(Router);
  @Input() lateral = false;
  @Output() cerrar = new EventEmitter<void>();
  continuar() {
    if (this.lateral) this.cerrar.emit();
    else this.router.navigate(['/catalogo']);
  }
}
