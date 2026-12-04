const cache = new Map<string, string[]>();

export async function buscarPOI(lat: number, lon: number): Promise<string[]> {
  const chave = `${lat.toFixed(5)},${lon.toFixed(5)}`;
  const emCache = cache.get(chave);
  if (emCache) return emCache;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(
      `https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&limit=5&radius=0.1`,
      { signal: controller.signal },
    );
    if (!res.ok) throw new Error(`Photon: erro ${res.status}`);

    const { features } = await res.json();
    const nomes = [
      ...new Set<string>(
        (features ?? []).map((f: any) => f.properties?.name).filter(Boolean),
      ),
    ];
    cache.set(chave, nomes);
    return nomes;
  } finally {
    clearTimeout(timeout);
  }
}
