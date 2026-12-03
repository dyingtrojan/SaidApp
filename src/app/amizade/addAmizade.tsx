import { Sombras } from "@/components/shadows";
import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { UserCard } from "@/components/userCard";
import { addFriendship, getUserByHandle, getUserFriendship } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TextInput, View } from "react-native";
import { Usuarios } from "../interfaces/usuarios";

async function buscarUsuarios(handle: string): Promise<Usuarios[]> {
  const USER_ID = await getUserID();
  const [res, amizades] = await Promise.all([getUserByHandle(handle), getUserFriendship(USER_ID)]);
  const jaRelacionados = new Set(
    amizades.map((f) => (f.usuario1id === USER_ID ? f.usuario2id : f.usuario1id)),
  );
  return (res.data ?? []).filter((u) => !jaRelacionados.has(u.id));
}

export default function AddAmizade() {
  const [busca, setBusca] = useState("");
  const [usuarios, setUsuarios] = useState<Usuarios[]>([]);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    const termo = busca.replaceAll("@", "").trim();
    if (!termo) {
      setUsuarios([]);
      return;
    }
    let ativo = true;
    const t = setTimeout(async () => {
      setBuscando(true);
      const lista = await buscarUsuarios(termo);
      if (!ativo) return;
      setUsuarios(lista);
      setBuscando(false);
    }, 300);
    return () => {
      ativo = false;
      clearTimeout(t);
    };
  }, [busca]);

  async function pedir(usuario: Usuarios) {
    const res = await addFriendship(usuario.id);
    if (!res.success) {
      return aviso((res.error as any)?.message ?? "Não foi possível enviar a solicitação.");
    }
    router.replace("/(tabs)/amizades");
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader
        titulo="Adicionar amizade"
        subtitulo="Busque pelo nome de usuário"
        voltarPara="/(tabs)/amizades"
      />
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <TextInput
          style={[styles.input, { backgroundColor: Colors.branco }]}
          placeholder="Digite o nome de usuário (@nome_de_usuario)"
          value={busca}
          placeholderTextColor={"#b4b0b0"}
          onChangeText={setBusca}
          autoCapitalize="none"
        />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {buscando && <ActivityIndicator />}
        {usuarios.map((usuario) => (
          <View
            key={usuario.id}
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 12,
              padding: 14,
              borderRadius: 16,
              backgroundColor: Colors.branco,
              ...Sombras.leve,
            }}
          >
            <UserCard
              id={usuario.id}
              nome={usuario.nome}
              username={usuario.username}
              fotoperfil={usuario.fotoperfil}
            />
            <Button text="Pedir solicitação" onClick={() => pedir(usuario)} />
          </View>
        ))}
        {!buscando && busca.trim() !== "" && usuarios.length === 0 && (
          <Text>Ninguém encontrado.</Text>
        )}
      </ScrollView>
    </View>
  );
}
