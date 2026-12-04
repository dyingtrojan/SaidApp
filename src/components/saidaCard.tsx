import { MESES_ABREV, formatarHora } from "@/lib/datas";
import { getUserID } from "@/lib/session";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "./button";
import { Colors } from "./colors";
import { Sombras } from "./shadows";

type SaidaCardProps = {
  id?: number;
  titulo: string;
  local: string;
  grupo: string;
  data: string;
  usuarioCriadorID?: string;
  imagemPath?: string;
};

export function SaidaCard(props: SaidaCardProps) {
  const [userID, setUserID] = useState("");

  useEffect(() => {
    getUserID().then(setUserID);
  }, []);

  const dataEvento = new Date(props.data);
  if (isNaN(dataEvento.getTime()) || dataEvento < new Date()) {
    return null;
  }

  const titulo = props.titulo ?? "";
  const ehCriador = !!userID && !!props.usuarioCriadorID && userID === props.usuarioCriadorID;

  return (
    <View style={styles.container}>
      <View style={styles.topPart}>
        <View style={styles.dateBox}>
          <Text style={{ fontSize: 24, fontWeight: "bold" }}>
            {String(dataEvento.getDate()).padStart(2, "0")}
          </Text>
          <Text>{MESES_ABREV[dataEvento.getMonth()]}</Text>
          <Text>{dataEvento.getFullYear()}</Text>
          <Text>{formatarHora(dataEvento)}</Text>
        </View>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Text style={styles.title}>
            {titulo.length > 33 ? titulo.slice(0, 32) + "..." : titulo}
          </Text>
        </View>
      </View>
      {props.local.length > 0 && <Text style={{fontSize: 24}}>{props.local}</Text>}
      <Text>{props.grupo}</Text>
      {ehCriador && props.id != null && (
        <View style={{ alignSelf: "center" }}>
          <Button
            text="Editar evento"
            onClick={() => router.push(`/eventos/editar/${props.id}`)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.branco,
    gap: 12,
    padding: 20,
    borderRadius: 16,
    margin: 10,
    width: 300,
    ...Sombras.leve,
  },
  topPart: {
    flexDirection: "row",
    gap: 10,
  },
  title: {
    fontFamily: "Quicksand_700Bold",
    textAlign: "left",
    fontSize: 24,
  },
  dateBox: {
    backgroundColor: Colors.cream,
    padding: 10,
    alignItems: "center",
    borderRadius: 15,
    minWidth: 80,
  },
});
