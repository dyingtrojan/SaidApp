import { GrupoCard } from "@/components/grupoCard";
import { HeaderButton } from "@/components/headerButton";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { getGroupsLocalUserIsMemberInfo } from "@/lib/databaseHandler";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Grupo } from "../interfaces/grupo";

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
    <SafeAreaView style={{ flex: 1 }}>
      <View style={[ContainerStyles.centerContainer, { flex: 1 }]}>
        <Text style={styles.title}>Grupos</Text>
        <View>
          <View style={HeaderStyles.fixedHeader}>
            <HeaderButton
              text="Criar grupo"
              onClick={() => router.push("/grupo/criar")}
            />
            <HeaderButton
              text="Recomendações de grupos"
              onClick={() => router.push("/grupo/gruposSimilares")}
            />
          </View>
        </View>
        <Text>{"\n"}</Text>
        <Text style={styles.subtitle}>Grupos que você participa</Text>
        <Text>{"\n"}</Text>
        <ScrollView style={{ width: "100%" }} contentContainerStyle={{ paddingBottom: 20 }}>
          {loading ? (
            <ActivityIndicator />
          ) : data.length === 0 ? (
            <Text style={{ textAlign: "center" }}>Você ainda não participa de nenhum grupo.</Text>
          ) : (
            data.map((grupo) => (
              <View key={grupo.id}>
                <GrupoCard
                  id={grupo.id}
                  nome={grupo.nome}
                  descricao={grupo.descricao}
                  usuarioCriadorID={grupo.usuariocriadorid}
                  onChange={carregar}
                />
                <Text>{"\n"}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
