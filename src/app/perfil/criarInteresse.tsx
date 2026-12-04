import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { createInterest } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import Slider from "@expo/ui/community/slider";
import { Link, router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CriarInteresse() {
  const [nome, setNome] = useState("");
  const [quietude, setQuietude] = useState(0);
  const [comLevels, setComLevels] = useState(0);

  async function criar() {
    if (!nome.trim()) return aviso("Dê um nome ao interesse.");
    const res = await createInterest(nome, quietude, comLevels);
    if (!res.success) {
      return aviso((res.error as any)?.message ?? "Não foi possível criar o interesse.");
    }
    router.back();
  }

  return (
    <SafeAreaView style={ContainerStyles.normalContainer}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <View style={HeaderStyles.header}>
          <Text style={styles.title}>Criação de interesse</Text>
          <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/perfil/interesses"}>
            ← Voltar
          </Link>
        </View>
        <View style={ContainerStyles.formContainer}>
          <Text>Nome do novo interesse</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} maxLength={40} />
          <Text>{"\n"}</Text>
          <Text>O quão quieto o interesse pode ser realizado (-50 - 50): </Text>
          <Slider
            style={{ width: "100%", height: 40 }}
            value={quietude}
            onValueChange={setQuietude}
            minimumValue={-50}
            maximumValue={50}
            step={0.1}
          />
          <Text>{quietude.toFixed(1)}</Text>
          <Text>O quão comunicativo você tem que ser (-50 - 50): </Text>
          <Slider
            style={{ width: "100%", height: 40 }}
            value={comLevels}
            onValueChange={setComLevels}
            minimumValue={-50}
            maximumValue={50}
            step={0.1}
          />
          <Text>{comLevels.toFixed(1)}</Text>
          <Button text="Criar Interesse" onClick={criar} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
