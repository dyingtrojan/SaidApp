import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { criarGrupo } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { router } from "expo-router";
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
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Novo grupo" subtitulo="Reúna gente com os mesmos interesses" voltarPara="/(tabs)/grupos" />
      <ScrollView contentContainerStyle={ContainerStyles.telaConteudo} keyboardShouldPersistTaps="handled">
        <View style={ContainerStyles.formContainer}>
          <Text>Nome do grupo</Text>
          <TextInput value={nome} onChangeText={setNome} style={styles.input} maxLength={60} />
          <View style={styles.espaco} />
          <Text>Descrição do grupo</Text>
          <TextInput
            value={descricao}
            onChangeText={setDescricao}
            style={styles.multilineInput}
            multiline
            numberOfLines={4}
            maxLength={200}
          />
          <View style={styles.espaco} />
          <Button text="Criar Grupo" onClick={criar} />
        </View>
      </ScrollView>
    </View>
  );
}
