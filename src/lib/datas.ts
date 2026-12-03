const pad = (n: number) => String(n).padStart(2, "0");

export const MESES_ABREV = [
  "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
  "JUL", "AGO", "SET", "OUT", "NOV", "DEZ",
];

export function dataValida(d: unknown): d is Date {
  return d instanceof Date && !isNaN(d.getTime());
}

export function paraDataISO(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function deISOData(valor?: string | null): Date | null {
  if (!valor) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(valor);
  return dataValida(d) ? d : null;
}

export function paraInputLocal(d: Date) {
  return `${paraDataISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatarData(d: Date) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function formatarHora(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatarDataHora(d: Date) {
  return `${formatarData(d)} ${formatarHora(d)}`;
}
