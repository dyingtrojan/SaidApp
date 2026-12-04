import { Colors } from "@/components/colors";
import { HeaderButton } from "@/components/headerButton";
import { SaidaCard } from "@/components/saidaCard";
import { ScreenHeader } from "@/components/screenHeader";
import { getUpcomingEventsOfUser } from "@/lib/databaseHandler";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { Evento } from "../interfaces/evento";

export default function Eventos() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      getUpcomingEventsOfUser().then((lista) => {
        if (!ativo) return;
        setEventos(lista);
        setLoading(false);
      });
      return () => {
        ativo = false;
      };
    }, []),
  );

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Eventos" subtitulo="As próximas saídas dos seus grupos" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, alignItems: "center", gap: 10 }}>
        <View style={{ alignSelf: "flex-start" }}>
          <HeaderButton variant="primario" icon="add" text="Criar evento" onClick={() => router.push("/eventos/criar")} />
        </View>
        {loading ? (
          <ActivityIndicator />
        ) : eventos.length === 0 ? (
          <Text>Nenhum evento marcado ainda.</Text>
        ) : (
          eventos.map((evento) => (
            <SaidaCard
              key={evento.id}
              id={evento.id}
              titulo={evento.descricao}
              local={evento.local ?? "Local não definido"}
              data={evento.datahora}
              grupo={evento.grupo?.nome ?? ""}
              usuarioCriadorID={evento.usuariocriadorid}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}
