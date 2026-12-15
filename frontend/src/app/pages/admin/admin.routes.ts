import { Routes } from '@angular/router';
import { AdminComponent } from './admin.component';
import { PerfumesComponent } from '../perfumes/perfumes.component';
import { FormularioComponent } from '../formulario/formulario.component';
import { PacksComponent } from '../packs/packs.component';
import { OfertasComponent } from '../ofertas/ofertas.component';
import { PedidosComponent } from '../pedidos/pedidos.component';

export const adminRoutes: Routes = [
  {
    path: '',
    component: AdminComponent,
    title: 'Administración · Decanly',
    children: [
      { path: '', redirectTo: 'perfumes', pathMatch: 'full' },
      { path: 'perfumes', component: PerfumesComponent },
      { path: 'perfumes/nuevo', component: FormularioComponent },
      { path: 'perfumes/editar/:id', component: FormularioComponent },
      { path: 'promociones/packs', component: PacksComponent, title: 'Gestionar packs · Decanly' },
      { path: 'promociones', component: OfertasComponent },
      { path: 'pedidos', component: PedidosComponent },
    ],
  },
];
