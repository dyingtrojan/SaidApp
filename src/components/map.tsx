import { useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Camera, Map, Marker, type MapRef } from '@maplibre/maplibre-react-native';

export type Posicao = { latitude: number; longitude: number };

export type MapaProps = {
  coords: Posicao;
  aoSelecionar?: (posicao: Posicao, nomes?: string[]) => void;
};

const ESTILO = 'https://tiles.openfreemap.org/styles/liberty';
const RAIO = 35; // px ao redor do toque

export default function Mapa({ coords, aoSelecionar }: MapaProps) {
  const mapRef = useRef<MapRef>(null);
  const [posicao, setPosicao] = useState<Posicao>(coords);

  async function aoTocar(e: any) {
    const [longitude, latitude] = e.nativeEvent.lngLat;
    const nova = { latitude, longitude };
    setPosicao(nova);
  
    let nomes: string[] = [];
    try {
      const [x, y] = e.nativeEvent.point;
      const features: any = await mapRef.current?.queryRenderedFeatures([x, y]);
      nomes = [
        ...new Set<string>(
          (features ?? [])
            .map((f: any) => f.properties?.name)
            .filter(Boolean)
        ),
      ];
    } catch (err) {
      console.log('queryRenderedFeatures falhou', err);
    }
    aoSelecionar?.(nova, nomes);
  }

  return (
    <View style={{flex: 1, backgroundColor: "#fff", overflow: "hidden"}}>
      <Map
        ref={mapRef}
        style={styles.mapa}
        mapStyle={ESTILO}
        androidView="texture"
        onPress={aoTocar}
      >
        <Camera initialViewState={{ center: [coords.longitude, coords.latitude], zoom: 15 }} />
        <Marker lngLat={[posicao.longitude, posicao.latitude]}>
          <View style={styles.marcador} />
        </Marker>
      </Map>
      <Text
        onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}
      >
        © OpenStreetMap contributors
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  mapa: { flex: 1 },
  marcador: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
    borderColor: 'white',
    backgroundColor: '#1a73e8',
  },
});
