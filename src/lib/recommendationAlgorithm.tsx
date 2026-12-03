
export const DISTANCIA_MAXIMA = 2.5;

export function CalcPoints(pos_x: number, pos_y: number, want_pos_x: number, want_pos_y: number) {
  const distancia = Math.sqrt(
    (pos_x - want_pos_x) ** 2 + (pos_y - want_pos_y) ** 2,
  );
  return { recommend: distancia <= DISTANCIA_MAXIMA, distancia };
}
