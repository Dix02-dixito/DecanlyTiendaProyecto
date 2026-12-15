export interface Promocion {
  id?: number;
  nombre: string;
  porcentaje: number;
  productoId: number;
}
export interface DatosPack {
  nombre: string;
  ocasion: string;
  productoIds: number[];
}
export interface Pack extends DatosPack {
  id: number;
  perfumes: string[];
}
