import { Colors } from "@/components/colors";
import { GrupoCard } from "@/components/grupoCard";
import { SaidaCard } from "@/components/saidaCard";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { getRecommendedGroups, getUpcomingEventsOfUser } from "@/lib/databaseHandler";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Evento } from "../interfaces/evento";
import { Grupo } from "../interfaces/grupo";

export default function TelaInicial() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [gruposRecomendados, setGruposRecomendados] = useState<Grupo[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    const [evs, grs] = await Promise.all([getUpcomingEventsOfUser(), getRecommendedGroups()]);
    setEventos(evs);
    setGruposRecomendados(grs);
    setCarregando(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  return (
    <ScrollView style={{ backgroundColor: Colors.light }}>
      <SafeAreaView style={{ padding: 10 }}>
        <Text style={styles.subtitle}>Próximas saídas</Text>
        <Text>{"\n"}</Text>
        {carregando ? (
          <ActivityIndicator />
        ) : (
          <ScrollView horizontal style={ContainerStyles.sidewaysContainer}>
            {eventos.length === 0 ? (
              <Text>Nenhum evento marcado ainda.</Text>
            ) : (
              eventos.map((evento) => (
                <SaidaCard
                  key={evento.id}
                  id={evento.id}
                  titulo={evento.descricao}
                  local={evento.local ?? ""}
                  data={evento.datahora}
                  grupo={evento.grupo?.nome ?? ""}
                  usuarioCriadorID={evento.usuariocriadorid}
                />
              ))
            )}
          </ScrollView>
        )}
        <Text>{"\n"}</Text>
        <Text style={styles.subtitle}>Recomendações de grupos para participar</Text>
        <Text>{"\n"}</Text>
        <View style={ContainerStyles.groupIndexContainer}>
          {carregando ? null : gruposRecomendados.length === 0 ? (
            <Text>Nenhuma recomendação disponível ainda. Adicione interesses ao seu perfil!</Text>
          ) : (
            gruposRecomendados.map((grupo) => (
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
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}
