import * as Location from "expo-location";
import { useEffect, useState } from "react";
import type { Posicao } from "./map";

export function useLocalizacao() {
  const [coords, setCoords] = useState<Posicao | undefined>();
  const [erro, setErro] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setErro("Permissão de localização negada");
          return;
        }
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      } catch (e) {
        setErro("Não foi possível obter a localização");
      }
    })();
  }, []);

  return { coords, erro };
}
