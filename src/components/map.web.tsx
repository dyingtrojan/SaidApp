import { lazy, Suspense, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import type { MapaProps } from './map';

const MapaLeaflet = lazy(() => import('./mapLeaflet'));

export default function Mapa(props: MapaProps) {
  const [noNavegador, setNoNavegador] = useState(false);

  useEffect(() => setNoNavegador(true), []);

  if (!noNavegador) return <ActivityIndicator />;

  return (
    <Suspense fallback={<ActivityIndicator />}>
      <View style={{ flex: 1, minHeight: 300, backgroundColor: '#fff' }}>
        <MapaLeaflet {...props} />
        <Text
          style={{ fontSize: 11, padding: 4 }}
          onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}
        >
          © OpenStreetMap contributors
        </Text>
      </View>
    </Suspense>
  );
}