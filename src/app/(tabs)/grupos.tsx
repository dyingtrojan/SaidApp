import { Colors } from "@/components/colors";
import { GrupoCard } from "@/components/grupoCard";
import { HeaderButton } from "@/components/headerButton";
import { ScreenHeader } from "@/components/screenHeader";
import { getGroupsLocalUserIsMemberInfo } from "@/lib/databaseHandler";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { Grupo } from "../interfaces/grupo";
import { Sombras } from "@/components/shadows";

export default function Grupos() {
  const [data, setData] = useState<Grupo[]>([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setData(await getGroupsLocalUserIsMemberInfo());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Grupos" subtitulo="Os grupos em que você participa" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={[Sombras.media, { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 }]}>
          <HeaderButton variant="primario" icon="add" text="Criar grupo" onClick={() => router.push("/grupo/criar")} />
          <HeaderButton icon="sparkles-outline" text="Recomendações" onClick={() => router.push("/grupo/gruposSimilares")} />
        </View>
        {loading ? (
          <ActivityIndicator />
        ) : data.length === 0 ? (
          <Text style={{ textAlign: "center" }}>Você ainda não participa de nenhum grupo.</Text>
        ) : (
          data.map((grupo) => (
            <View key={grupo.id} style={{ marginBottom: 16 }}>
              <GrupoCard
                id={grupo.id}
                nome={grupo.nome}
                descricao={grupo.descricao}
                usuarioCriadorID={grupo.usuariocriadorid}
                onChange={carregar}
              />
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
