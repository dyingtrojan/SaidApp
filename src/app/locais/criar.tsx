import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { criarLocal } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { Link, router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";

export default function CriarLocal() {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");

  async function salvar() {
    if (!nome.trim()) return aviso("Dê um nome ao local.");
    const res = await criarLocal(nome, descricao);
    if (!res.success) return aviso("Não foi possível salvar o local.");
    router.replace("/(tabs)");
  }

  return (
    <ScrollView contentContainerStyle={ContainerStyles.centerContainer} keyboardShouldPersistTaps="handled">
      <View style={ContainerStyles.formContainer}>
        <View style={HeaderStyles.header}>
          <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/(tabs)"}>
            ← Voltar
          </Link>
          <Text>{"\n"}</Text>
        </View>
        <Text style={styles.title}>Novo local</Text>
        <Text>{"\n"}</Text>
        <Text>Nome do local</Text>
        <TextInput value={nome} onChangeText={setNome} style={styles.input} />
        <Text>{"\n"}</Text>
        <Text>Descrição</Text>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          style={styles.multilineInput}
          multiline
          numberOfLines={4}
          maxLength={200}
        />
        <Text>{"\n"}</Text>
        <Button text="Salvar local" onClick={salvar} />
      </View>
    </ScrollView>
  );
}
