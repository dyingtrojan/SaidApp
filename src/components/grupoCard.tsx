import { Interesse } from "@/app/interfaces/interesse";
import { aviso } from "@/lib/dialogs";
import {
  addUserToGroup,
  getGroupInterestsInfo,
  getGroupMembers,
  removeMemberFromGroup,
} from "@/lib/databaseHandler";
import { getUserID } from "@/lib/session";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "./button";
import { Colors } from "./colors";
import { Sombras } from "./shadows";
import { styles } from "./styles";

type GrupoCardProps = {
  id: number;
  nome: string;
  descricao: string;
  usuarioCriadorID: string;
  
  onChange?: () => void;
};

export function GrupoCard(props: GrupoCardProps) {
  const [userId, setUserId] = useState("");
  const [interesses, setInteresses] = useState<Interesse[]>([]);
  const [membros, setMembros] = useState<string[]>([]);

  useEffect(() => {
    let ativo = true;
    (async () => {
      const [uid, ints, mems] = await Promise.all([
        getUserID(),
        getGroupInterestsInfo(props.id),
        getGroupMembers(props.id),
      ]);
      if (!ativo) return;
      setUserId(uid);
      setInteresses(ints);
      setMembros((mems.data ?? []).map((m) => m.usuarioid));
    })();
    return () => {
      ativo = false;
    };
  }, [props.id]);

  const participa = membros.includes(userId);
  const ehCriador = !!userId && userId === props.usuarioCriadorID;

  async function alternarParticipacao() {
    if (!userId) return;
    if (participa) {
      const res = await removeMemberFromGroup(props.id, userId);
      if (!res.success) return aviso("Não foi possível sair do grupo.");
      setMembros((m) => m.filter((id) => id !== userId));
    } else {
      const res = await addUserToGroup(props.id, userId);
      if (!res.success) return aviso("Não foi possível entrar no grupo.");
      setMembros((m) => [...m, userId]);
    }
    props.onChange?.();
  }

  return (
    <View style={style.grupoCard}>
      <Text style={styles.subtitle}>{props.nome}</Text>
      <Text style={style.espaco}>{props.descricao}</Text>
      <Text style={style.espaco}>
        {membros.length} {membros.length === 1 ? "membro" : "membros"}
      </Text>
      {interesses.length > 0 && (
        <View style={style.espaco}>
          <Text>Interesses:</Text>
          {interesses.map((interesse) => (
            <Text key={interesse.id}>· {interesse.nome}</Text>
          ))}
        </View>
      )}
      <View style={[style.espaco, { alignItems: "center" }]}>
        {ehCriador && (
          <>
            <Button
              text="Editar esse grupo"
              onClick={() => router.push(`/grupo/editar/${props.id}`)}
            />
            <Text>Você criou esse grupo.</Text>
          </>
        )}
        <Button text={participa ? "Sair do grupo" : "Entrar no grupo"} onClick={alternarParticipacao} />
      </View>
    </View>
  );
}

const style = StyleSheet.create({
  grupoCard: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.branco,
    borderRadius: 16,
    padding: 20,
    ...Sombras.leve,
  },
  espaco: {
    marginTop: 12,
  },
});
