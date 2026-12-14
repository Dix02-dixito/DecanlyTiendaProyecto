import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

export const requiereSesion: CanActivateChildFn = async (_, estado) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  try {
    await sesion.sesion();
    await sesion.csrf();
    return true;
  } catch {
    return router.createUrlTree(['/cuenta'], { queryParams: { volver: estado.url } });
  }
};
