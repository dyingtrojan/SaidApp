import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { criarGrupo } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { Link, router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";

export default function CriarGrupoPage() {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");

  async function criar() {
    if (!nome.trim()) return aviso("Dê um nome ao grupo.");
    const res = await criarGrupo(nome, descricao);
    if (!res.success) return aviso("Não foi possível criar o grupo.");
    router.replace("/(tabs)/grupos");
  }

  return (
    <ScrollView contentContainerStyle={ContainerStyles.centerContainer} keyboardShouldPersistTaps="handled">
      <View style={ContainerStyles.login}>
        <View style={HeaderStyles.header}>
          <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/(tabs)/grupos"}>
            ← Voltar
          </Link>
          <Text>{"\n"}</Text>
        </View>
        <Text style={styles.title}>Novo grupo</Text>
        <Text>{"\n"}</Text>
        <Text>Nome do grupo</Text>
        <TextInput value={nome} onChangeText={setNome} style={styles.input} maxLength={60} />
        <Text>{"\n"}</Text>
        <Text>Descrição do grupo</Text>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          style={styles.multilineInput}
          multiline
          numberOfLines={4}
          maxLength={200}
        />
        <Text>{"\n"}</Text>
        <Button text="Criar Grupo" onClick={criar} />
      </View>
    </ScrollView>
  );
}
