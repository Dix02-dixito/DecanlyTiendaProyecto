import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  private router = inject(Router);
  private sesion = inject(SesionService);
  mensaje = '';
  async salir() {
    try {
      await this.sesion.salir();
      await this.router.navigate(['/cuenta']);
    } catch {
      this.mensaje = 'No se pudo cerrar la sesión.';
    }
  }
}
