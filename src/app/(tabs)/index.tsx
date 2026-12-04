import { Colors } from "@/components/colors";
import { GrupoCard } from "@/components/grupoCard";
import { SaidaCard } from "@/components/saidaCard";
import { ScreenHeader } from "@/components/screenHeader";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { getRecommendedGroups, getUpcomingEventsOfUser } from "@/lib/databaseHandler";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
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
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader logo titulo="SaidApp" subtitulo="Marque saídas e conheça gente nova" />
      <ScrollView contentContainerStyle={{ paddingVertical: 16, paddingBottom: 40 }}>
        <Text style={[styles.secao, { paddingHorizontal: 16 }]}>Próximas saídas</Text>
        <View style={{ height: 8 }} />
        {carregando ? (
          <ActivityIndicator />
        ) : eventos.length === 0 ? (
          <Text style={{ paddingHorizontal: 16 }}>Nenhum evento marcado ainda.</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={true} contentContainerStyle={{ paddingHorizontal: 6, paddingVertical: 6 }}>
            {eventos.map((evento) => (
              <SaidaCard
                key={evento.id}
                id={evento.id}
                titulo={evento.descricao}
                local={evento.local ?? ""}
                data={evento.datahora}
                grupo={evento.grupo?.nome ?? ""}
                usuarioCriadorID={evento.usuariocriadorid}
              />
            ))}
          </ScrollView>
        )}
        <View style={{ height: 20 }} />
        <Text style={[styles.secao, { paddingHorizontal: 16 }]}>Grupos para você</Text>
        <View style={{ height: 8 }} />
        <View style={ContainerStyles.groupIndexContainer}>
          {carregando ? null : gruposRecomendados.length === 0 ? (
            <Text>Nenhuma recomendação disponível ainda. Adicione interesses ao seu perfil!</Text>
          ) : (
            gruposRecomendados.map((grupo) => (
              <View key={grupo.id} style={{ marginBottom: 16 }}>
                <GrupoCard
                  nome={grupo.nome}
                  id={grupo.id}
                  descricao={grupo.descricao}
                  usuarioCriadorID={grupo.usuariocriadorid}
                  onChange={carregar}
                />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
