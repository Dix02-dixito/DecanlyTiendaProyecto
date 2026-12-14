export interface Promocion {
  id?: number;
  nombre: string;
  porcentaje: number;
  productoId: number;
}
export interface Pack {
  nombre: string;
  ocasion: string;
  perfumes: string[];
}
