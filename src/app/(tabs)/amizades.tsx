import { Button } from "@/components/button";
import { HeaderButton } from "@/components/headerButton";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { UserCard } from "@/components/userCard";
import {
  acceptFriendship,
  getAmizadesComUsuarios,
  removeFriendship,
} from "@/lib/databaseHandler";
import { aviso, confirmar } from "@/lib/dialogs";
import { Divider } from "@rneui/base";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
    <SafeAreaView style={ContainerStyles.normalContainer}>
      <View style={HeaderStyles.header}>
        <Text style={styles.title}>Amizades</Text>
        <View style={{ flexDirection: "row" }}>
          <HeaderButton
            text="Adicionar uma amizade"
            onClick={() => router.push("/amizade/addAmizade")}
          />
          <View style={{ flexDirection: "row-reverse" }}>
            <HeaderButton text="Atualizar" onClick={carregar} />
          </View>
        </View>
      </View>
      <ScrollView>
        <Text>{"\n"}</Text>
        <Divider />
        <Text>{"\n"}</Text>
        {loading ? (
          <ActivityIndicator />
        ) : itens.length === 0 ? (
          <Text>Você ainda não tem amizades. Que tal adicionar alguém?</Text>
        ) : (
          SECOES.map(({ status, titulo }) => {
            const lista = itens.filter((i) => i.status === status);
            if (lista.length === 0) return null;
            return (
              <View key={status}>
                <Text style={styles.subtitle}>{titulo}</Text>
                <Text>{"\n"}</Text>
                {lista.map((item) => (
                  <View key={item.usuario.id} style={{ flexDirection: "column", gap: 15 }}>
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
                    <Divider />
                    <Text>{"\n"}</Text>
                  </View>
                ))}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
