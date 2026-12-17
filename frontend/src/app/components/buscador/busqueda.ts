import { Articulo } from '../../models/articulo';
import { Producto } from '../../models/producto';

function normalizar(texto: string) {
  return texto
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function coincide(
  texto: string,
  ...campos: (string | undefined)[]
) {
  if (!texto.trim()) return true;

  const contenido = normalizar(campos.join(' '));

  return normalizar(texto)
    .split(/\s+/)
    .every(palabra => contenido.includes(palabra));
}

export function coincidePerfume(
  texto: string,
  p: Producto
) {
  return coincide(
    texto,
    p.nombre,
    p.ficha.marca,
    p.promocion?.nombre
  );
}

export function coincidePack(
  texto: string,
  pack: Articulo
) {
  const perfumes = pack.productos.flatMap(
    p => [p.nombre, p.ficha.marca]
  );

  return coincide(
    texto,
    pack.nombre,
    pack.ocasion,
    ...perfumes
  );
}