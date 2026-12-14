import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private http = inject(HttpClient);
  csrf() {
    return firstValueFrom(this.http.get('/api/csrf'));
  }
  sesion() {
    return firstValueFrom(this.http.get('/api/sesion', { responseType: 'text' }));
  }
  login(username: string, password: string) {
    return firstValueFrom(
      this.http.post('/api/login', new HttpParams({ fromObject: { username, password } })),
    );
  }
  salir() {
    return firstValueFrom(this.http.post('/api/logout', {}));
  }
}
