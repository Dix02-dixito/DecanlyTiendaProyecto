import { TiendaService } from './services/tienda.service';
import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import {
  NavigationStart,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CarritoService } from './services/carrito.service';
import { CarritoComponent } from './pages/carrito/carrito.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, CarritoComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly tienda = inject(TiendaService);
  readonly carro = inject(CarritoService);
  @ViewChild('panel') panel!: ElementRef<HTMLDialogElement>;
  lateral = false;
  constructor() {
    this.tienda.actualizar();
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((evento) => {
        if (evento instanceof NavigationStart && this.lateral) this.panel.nativeElement.close();
      });
    this.carro.abrir.pipe(takeUntilDestroyed()).subscribe((comprar) => {
      this.lateral = true;
      const panel = this.panel.nativeElement;
      panel.showModal();
      panel.scrollTop = 0;
      if (comprar) requestAnimationFrame(() => panel.querySelector('input')?.focus());
    });
  }
}
