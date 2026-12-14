import { Routes } from '@angular/router';
import { InicioComponent } from './pages/inicio/inicio.component';
import { CatalogoComponent } from './pages/catalogo/catalogo.component';
import { DetalleComponent } from './pages/detalle/detalle.component';
import { PromocionesComponent } from './pages/promociones/promociones.component';
import { CuentaComponent } from './pages/cuenta/cuenta.component';
import { CarritoComponent } from './pages/carrito/carrito.component';
import { NoEncontradaComponent } from './pages/no-encontrada/no-encontrada.component';
import { requiereSesion } from './services/sesion.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent, title: 'Inicio · Decanly' },
  {
    path: 'catalogo',
    children: [
      { path: '', component: CatalogoComponent, title: 'Catálogo · Decanly' },
      { path: ':id', component: DetalleComponent, title: 'Perfume · Decanly' },
    ],
  },
  { path: 'promociones', component: PromocionesComponent, title: 'Promociones · Decanly' },
  { path: 'cuenta', component: CuentaComponent, title: 'Mi cuenta · Decanly' },
  { path: 'carrito', component: CarritoComponent, title: 'Carrito · Decanly' },
  {
    path: 'admin',
    canActivateChild: [requiereSesion],
    loadChildren: () => import('./pages/admin/admin.routes').then((m) => m.adminRoutes),
  },
  { path: '**', component: NoEncontradaComponent, title: 'Página no encontrada · Decanly' },
];
