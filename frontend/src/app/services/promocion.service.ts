import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { Promocion, Pack } from '../models/promocion';
@Injectable({ providedIn: 'root' })
export class PromocionService {
  private http = inject(HttpClient);
  promociones() {
    return firstValueFrom(this.http.get<Promocion[]>('/api/promociones'));
  }
  guardarPromo(p: Promocion) {
    return firstValueFrom(
      p.id ? this.http.put('/api/promociones/' + p.id, p) : this.http.post('/api/promociones', p),
    );
  }
  eliminarPromo(id: number) {
    return firstValueFrom(this.http.delete('/api/promociones/' + id));
  }
  packs() {
    return firstValueFrom(this.http.get<Pack[]>('/api/packs'));
  }
}
