import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { GrupoCard } from "@/components/grupoCard";
import { styles } from "@/components/styles";
import { getRecommendedGroups } from "@/lib/databaseHandler";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { Grupo } from "../interfaces/grupo";

export default function GrupoSimilares() {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setGrupos(await getRecommendedGroups());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader
        titulo="Recomendações"
        subtitulo="Grupos com interesses parecidos com os seus"
        voltarPara="/(tabs)/grupos"
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}>
        {loading ? (
          <ActivityIndicator />
        ) : grupos.length === 0 ? (
          <Text>Nenhuma recomendação ainda. Adicione interesses ao seu perfil para ver grupos parecidos.</Text>
        ) : (
          grupos.map((grupo) => (
            <GrupoCard
              key={grupo.id}
              nome={grupo.nome}
              id={grupo.id}
              descricao={grupo.descricao}
              usuarioCriadorID={grupo.usuariocriadorid}
              onChange={carregar}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
