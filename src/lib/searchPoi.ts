const cache = new Map<string, string[]>();

export async function buscarPOI(lat: number, lon: number): Promise<string[]> {
  const chave = `${lat.toFixed(5)},${lon.toFixed(5)}`;
  if (cache.has(chave)) return cache.get(chave)!;

  const tipos = ["shop", "amenity", "leisure", "tourism"];
  const query = `
    [out:json][timeout:25];
    is_in(${lat},${lon})->.a;
    (
      ${tipos.map((t) => `area.a[name][${t}];`).join("\n")}
      ${tipos.map((t) => `nwr(around:100,${lat},${lon})[name][${t}];`).join("\n")}
    );
    out center;
  `;

  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "SaidApp/1.0 (eswooow@gmail.com)", // troque o e-mail
    },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!res.ok) throw new Error(`Overpass: erro ${res.status}`);

  const { elements } = await res.json();
  const nomes = [...new Set<string>(elements.map((e: any) => e.tags.name))];
  cache.set(chave, nomes);
  return nomes;
}