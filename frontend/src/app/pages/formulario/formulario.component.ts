import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { ProductoService } from '../../services/producto.service';
import { TiendaService } from '../../services/tienda.service';
import { Opcion } from '../../models/producto';

@Component({
  selector: 'app-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './formulario.component.html',
  styleUrl: './formulario.component.css',
})
export class FormularioComponent implements OnInit {
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  private api = inject(ProductoService);
  private tienda = inject(TiendaService);
  private fb = inject(FormBuilder).nonNullable;
  productoForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    marca: ['', Validators.maxLength(80)],
    descripcion: ['', Validators.required],
    imagen: ['/perfume-08.svg', Validators.required],
    precio: [1, [Validators.required, Validators.min(0.01)]],
    stock: [1, [Validators.required, Validators.min(0)]],
    categoriaId: [0, Validators.min(1)],
    etiquetaIds: [[] as number[]],
  });
  etiquetas: Opcion[] = [];
  categorias: Opcion[] = [];
  mensaje = '';
  listo = false;
  ocupado = false;
  id?: number;
  ngOnInit() {
    const valor = this.ruta.snapshot.paramMap.get('id');
    if (valor !== null) {
      this.id = Number(valor);
      if (!Number.isSafeInteger(this.id) || this.id < 1) {
        this.mensaje = 'Identificador inválido.';
        return;
      }
    }
    forkJoin({
      categorias: this.api.categorias(),
      etiquetas: this.api.etiquetas(),
      producto: this.id ? this.api.getProductoById(this.id) : of(null),
    }).subscribe({
      next: ({ categorias, etiquetas, producto: p }) => {
        this.categorias = categorias;
        this.etiquetas = etiquetas;
        if (p) {
          this.productoForm.patchValue({
            nombre: p.nombre,
            precio: p.precio,
            stock: p.stock,
            categoriaId: p.categoria.id,
            etiquetaIds: p.etiquetas.map((e) => e.id),
            descripcion: p.ficha.descripcion,
            imagen: p.ficha.imagen,
            marca: p.ficha.marca || '',
          });
        } else this.productoForm.patchValue({ categoriaId: categorias[0]?.id || 0 });
        this.listo = true;
      },
      error: () => (this.mensaje = 'No se pudo cargar el formulario.'),
    });
  }
  marcar(id: number) {
    const campo = this.productoForm.controls.etiquetaIds;
    const ids = campo.value;
    campo.setValue(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  }
  guardar() {
    if (this.productoForm.invalid || this.ocupado) return;
    this.ocupado = true;
    const datos = this.productoForm.getRawValue();
    const accion = this.id
      ? this.api.actualizarProducto(this.id, datos)
      : this.api.crearProducto(datos);
    accion.subscribe({
      next: () => {
        this.tienda.actualizar();
        this.router.navigate(['/admin/perfumes']);
      },
      error: () => {
        this.ocupado = false;
        this.mensaje = 'No se pudo guardar. Revisa los campos y la sesión.';
      },
    });
  }
}
