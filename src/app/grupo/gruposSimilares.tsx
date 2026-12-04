import { GrupoCard } from "@/components/grupoCard";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { getRecommendedGroups } from "@/lib/databaseHandler";
import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
    <SafeAreaView style={ContainerStyles.normalContainer}>
      <View style={HeaderStyles.header}>
        <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/(tabs)/grupos"}>
          ← Voltar
        </Link>
        <Text style={styles.title}>Grupos com interesses similares</Text>
      </View>
      <Text>{"\n"}</Text>
      <ScrollView>
        {loading ? (
          <ActivityIndicator />
        ) : grupos.length === 0 ? (
          <Text>Nenhuma recomendação ainda. Adicione interesses ao seu perfil para ver grupos parecidos.</Text>
        ) : (
          grupos.map((grupo) => (
            <View key={grupo.id}>
              <GrupoCard
                nome={grupo.nome}
                id={grupo.id}
                descricao={grupo.descricao}
                usuarioCriadorID={grupo.usuariocriadorid}
                onChange={carregar}
              />
              <Text>{"\n"}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
