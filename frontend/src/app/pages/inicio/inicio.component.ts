import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { TiendaService } from '../../services/tienda.service';
import { TarjetaComponent } from '../../components/tarjeta/tarjeta.component';
import { PromocionesComponent } from '../../pages/promociones/promociones.component';

import { BuscadorComponent } from '../../components/buscador/buscador.component';
import { coincidePerfume } from '../../components/buscador/busqueda';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [BuscadorComponent, CurrencyPipe, RouterLink, TarjetaComponent, PromocionesComponent],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent {
  readonly tienda = inject(TiendaService);
  posicion = 0;
  texto = '';

  get encontrados() {
    return this.tienda.listado.filter((p) => coincidePerfume(this.texto, p));
  }

  aromas = ['Verano', 'Invierno', 'Dulce', 'Amaderado'];
  banners = [
    { marca: 'Valentino', titulo: 'Una noche en Roma', imagen: '/perfume-08.svg' },
    { marca: 'Xerjoff', titulo: 'Un viaje al Mediterráneo', imagen: '/perfume-32.svg' },
    { marca: 'Jean Paul Gaultier', titulo: 'El aroma del atardecer', imagen: '/perfume-34.svg' },
  ];

  get marcas() {
    return [...new Set(this.tienda.listado.map((p) => p.ficha.marca).filter(Boolean))].slice(0, 5);
  }
  private etiquetados(tag: string) {
    const lista = this.tienda.listado.filter((p) => p.etiquetas.some((e) => e.nombre === tag));
    return lista.length >= 4 ? lista : this.tienda.listado;
  }
  get destacados() {
    return this.etiquetados('Favorito');
  }
  get nuevos() {
    return this.etiquetados('Nuevo').slice(0, 4);
  }
  get seleccion() {
    return [
      ...this.destacados.slice(this.posicion),
      ...this.destacados.slice(0, this.posicion),
    ].slice(0, 4);
  }
  mover(n: number) {
    this.posicion = (this.posicion + n + this.destacados.length) % this.destacados.length;
  }
}