import { HeaderButton } from "@/components/headerButton";
import { SaidaCard } from "@/components/saidaCard";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { getUpcomingEventsOfUser } from "@/lib/databaseHandler";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
    <SafeAreaView style={ContainerStyles.normalContainer}>
      <View style={ContainerStyles.centerContainer}>
        <HeaderButton
          text="Criar evento"
          onClick={() => router.push("/eventos/criar")}
        />
        <ScrollView style={style.gap} contentContainerStyle={{ alignItems: "center", gap: 10 }}>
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
    </SafeAreaView>
  );
}

const style = StyleSheet.create({
  gap: {
    flex: 1,
    flexDirection: "column",
    width: "100%",
    overflow: "scroll",
  },
});
