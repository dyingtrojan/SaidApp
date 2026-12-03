import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { criarLocal } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { router } from "expo-router";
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
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Novo local" voltarPara="/(tabs)" />
      <ScrollView contentContainerStyle={ContainerStyles.telaConteudo} keyboardShouldPersistTaps="handled">
        <View style={ContainerStyles.formContainer}>
          <Text>Nome do local</Text>
          <TextInput value={nome} onChangeText={setNome} style={styles.input} />
          <View style={styles.espaco} />
          <Text>Descrição</Text>
          <TextInput
            value={descricao}
            onChangeText={setDescricao}
            style={styles.multilineInput}
            multiline
            numberOfLines={4}
            maxLength={200}
          />
          <View style={styles.espaco} />
          <Button text="Salvar local" onClick={salvar} />
        </View>
      </ScrollView>
    </View>
  );
}
