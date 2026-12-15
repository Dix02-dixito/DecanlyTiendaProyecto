import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-cuenta',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './cuenta.component.html',
  styleUrl: './cuenta.component.css',
})
export class CuentaComponent implements OnInit {
  private sesion = inject(SesionService);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);
  nombre = '';
  usuario = '';
  clave = '';
  mensaje = '';
  ocupado = false;
  cargando = true;
  async ngOnInit() {
    try {
      await this.sesion.csrf();
      this.nombre = await this.sesion.sesion();
    } catch (e: any) {
      if (e.status !== 401) this.mensaje = 'No se pudo conectar con la API.';
    } finally {
      this.cargando = false;
    }
  }
  async entrar() {
    if (this.ocupado) return;
    this.ocupado = true;
    try {
      await this.sesion.csrf();
      await this.sesion.login(this.usuario, this.clave);
      const volver = this.ruta.snapshot.queryParamMap.get('volver');
      this.mensaje = '';
      if (volver?.startsWith('/admin/')) {
        await this.router.navigateByUrl(volver);
      } else {
        this.nombre = await this.sesion.sesion();
      }
    } catch (e: any) {
      this.mensaje = e.status === 401 ? 'Usuario o contraseña incorrectos.' : 'Error de conexión.';
    } finally {
      this.clave = '';
      this.ocupado = false;
    }
  }
  async salir() {
    try {
      await this.sesion.salir();
      this.nombre = '';
    } catch {
      this.mensaje = 'No se pudo cerrar la sesión.';
    }
  }
}
