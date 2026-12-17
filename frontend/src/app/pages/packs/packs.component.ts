import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Articulo, armarPacks } from '../../models/articulo';
import { TiendaService } from '../../services/tienda.service';
import { PromocionService } from '../../services/promocion.service';

import { BuscadorComponent } from '../../components/buscador/buscador.component';
import { coincidePack } from '../../components/buscador/busqueda';

@Component({
  selector: 'app-packs',
  standalone: true,
  imports: [BuscadorComponent, CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './packs.component.html',
  styleUrl: './packs.component.css',
})
export class PacksComponent implements OnInit {
  readonly tienda = inject(TiendaService);
  private api = inject(PromocionService);
  private fb = inject(FormBuilder).nonNullable;
  private validadoresTexto = [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(80)];
  form = this.fb.group({
    nombre: ['', this.validadoresTexto],
    ocasion: ['', this.validadoresTexto],
    productoIds: this.fb.array([0, 0, 0].map(() => this.fb.control(0, Validators.min(1)))),
  });
  id?: number;
  editando = false;
  ocupado = false;
  mensaje = '';

  texto = '';

  get filtrados() {
    return this.tienda.packs.filter((pack) => coincidePack(this.texto, pack));
  }

  ngOnInit() {
    this.tienda.actualizar();
  }
  abrir(pack?: Articulo) {
    this.id = pack?.packId;
    this.form.reset({
      nombre: pack?.nombre ?? '',
      ocasion: pack?.ocasion ?? '',
      productoIds: pack?.productos.map((p) => p.id) ?? [0, 0, 0],
    });
    this.mensaje = '';
    this.editando = true;
  }
  get vista() {
    const datos = this.form.getRawValue();
    if (new Set(datos.productoIds).size !== 3) return undefined;
    return armarPacks([{ ...datos, id: this.id ?? 0 }], this.tienda.listado)[0];
  }
  guardar() {
    if (this.form.invalid || !this.vista || this.ocupado) return;
    this.ejecutar(() => this.api.guardarPack(this.form.getRawValue(), this.id), 'Pack guardado.');
  }
  eliminar(pack: Articulo) {
    const id = pack.packId;
    if (id && confirm('¿Eliminar el pack «' + pack.nombre + '» de la tienda?')) {
      this.ejecutar(() => this.api.eliminarPack(id), 'Pack eliminado.');
    }
  }
  private async ejecutar(accion: () => Promise<unknown>, mensaje: string) {
    this.ocupado = true;
    try {
      await accion();
      this.editando = false;
      await this.tienda.actualizar();
      this.mensaje = mensaje;
    } catch (e: any) {
      this.mensaje =
        e.status === 409
          ? 'Ya existe un pack con ese nombre.'
          : 'No se pudo completar la operación. Revisa la selección y tu sesión.';
    } finally {
      this.ocupado = false;
    }
  }
}
