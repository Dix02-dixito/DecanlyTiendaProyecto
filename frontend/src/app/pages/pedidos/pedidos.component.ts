import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { TiendaService } from '../../services/tienda.service';
import { PedidoService } from '../../services/pedido.service';
import { Pedido } from '../../models/pedido';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.css',
})
export class PedidosComponent implements OnInit {
  private api = inject(PedidoService);
  pedidos: Pedido[] = [];
  private async cargar() {
    this.pedidos = await this.api.pedidos();
  }
  estado(p: Pedido, valor: string) {
    this.ejecutar(() => this.api.estado(p.id, valor), 'Estado actualizado.');
  }
  quitarPedido(p: Pedido) {
    const aviso = p.estado === 'REGISTRADO' ? ' Se devolverán las unidades al inventario.' : '';
    if (confirm('¿Eliminar pedido #' + p.id + '?' + aviso))
      this.ejecutar(() => this.api.eliminarPedido(p.id), 'Pedido eliminado.');
  }

  private tienda = inject(TiendaService);
  mensaje = '';
  ocupado = false;
  async ngOnInit() {
    try {
      await this.cargar();
    } catch {
      this.mensaje = 'No se pudo cargar esta sección.';
    }
  }
  async ejecutar(accion: () => Promise<unknown>, mensaje: string) {
    this.ocupado = true;
    try {
      await accion();

      this.tienda.actualizar();
      await this.cargar();
      this.mensaje = mensaje;
    } catch (e: any) {
      this.mensaje =
        e.status === 409
          ? 'Este perfume ya tiene una promoción.'
          : 'No se pudo completar la operación.';
    } finally {
      this.ocupado = false;
    }
  }
}
