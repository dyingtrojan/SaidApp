import { Button } from "@/components/button";
import { Colors } from "@/components/colors";
import { HeaderButton } from "@/components/headerButton";
import { ScreenHeader } from "@/components/screenHeader";
import { Sombras } from "@/components/shadows";
import { styles } from "@/components/styles";
import { UserCard } from "@/components/userCard";
import {
  acceptFriendship,
  getAmizadesComUsuarios,
  removeFriendship,
} from "@/lib/databaseHandler";
import { aviso, confirmar } from "@/lib/dialogs";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { AmizadeComUsuario, StatusAmizade } from "../interfaces/amizade";

const SECOES: { status: StatusAmizade; titulo: string }[] = [
  { status: "recebida", titulo: "Solicitações recebidas" },
  { status: "enviada", titulo: "Solicitações enviadas" },
  { status: "amigo", titulo: "Amigos" },
];

export default function Amizades() {
  const [itens, setItens] = useState<AmizadeComUsuario[]>([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setItens(await getAmizadesComUsuarios());
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  async function aceitar(item: AmizadeComUsuario) {
    const res = await acceptFriendship(item.amizade.usuario1id, item.amizade.usuario2id);
    if (!res.success) aviso("Não foi possível aceitar a solicitação.");
    await carregar();
  }

  async function remover(item: AmizadeComUsuario, pergunta: string) {
    if (!(await confirmar(pergunta))) return;
    const res = await removeFriendship(item.amizade.usuario1id, item.amizade.usuario2id);
    if (!res.success) aviso("Não foi possível concluir a ação.");
    await carregar();
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Amizades" subtitulo="Seus amigos e solicitações" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={{ alignSelf: "flex-start", marginBottom: 8 }}>
          <HeaderButton
            variant="primario"
            icon="person-add-outline"
            text="Adicionar amizade"
            onClick={() => router.push("/amizade/addAmizade")}
          />
        </View>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 20 }} />
        ) : itens.length === 0 ? (
          <Text style={{ marginTop: 20 }}>Você ainda não tem amizades. Que tal adicionar alguém?</Text>
        ) : (
          SECOES.map(({ status, titulo }) => {
            const lista = itens.filter((i) => i.status === status);
            if (lista.length === 0) return null;
            return (
              <View key={status} style={{ marginTop: 16 }}>
                <Text style={styles.secao}>{titulo}</Text>
                {lista.map((item) => (
                  <View
                    key={item.usuario.id}
                    style={{
                      gap: 12,
                      marginTop: 12,
                      padding: 16,
                      borderRadius: 16,
                      backgroundColor: Colors.branco,
                      ...Sombras.leve,
                    }}
                  >
                    <UserCard
                      username={item.usuario.username}
                      nome={item.usuario.nome}
                      id={item.usuario.id}
                      fotoperfil={item.usuario.fotoperfil}
                    />
                    {status === "recebida" && (
                      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
                        <Button text="Aceitar" onClick={() => aceitar(item)} />
                        <Button
                          text="Recusar"
                          onClick={() => remover(item, `Recusar a solicitação de ${item.usuario.nome}?`)}
                        />
                      </View>
                    )}
                    {status === "enviada" && (
                      <Button
                        text="Cancelar solicitação"
                        onClick={() => remover(item, `Cancelar a solicitação para ${item.usuario.nome}?`)}
                      />
                    )}
                    {status === "amigo" && (
                      <Button
                        text="Sair da amizade"
                        onClick={() => remover(item, `Desfazer a amizade com ${item.usuario.nome}?`)}
                      />
                    )}
                  </View>
                ))}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
