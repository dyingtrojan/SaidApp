import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { aviso } from "@/lib/dialogs";
import { Link, router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { signInWithEmail } from "./authContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function entrar() {
    if (!email.trim() || !password) {
      aviso("Preencha e-mail e senha.");
      return;
    }
    const result = await signInWithEmail(email.trim(), password);
    if (result.success) {
      router.replace("/(tabs)");
    } else {
      const msg = (result.error as any)?.message;
      aviso(msg === "Conta removida ou banida." ? msg : "E-mail ou senha inválidos.");
    }
  }

  return (
    <SafeAreaView style={ContainerStyles.centerContainer}>
      <ScrollView
        contentContainerStyle={ContainerStyles.centerContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={ContainerStyles.login}>
          <View style={HeaderStyles.header}>
            <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/"}>
              ← Voltar
            </Link>
          </View>
          <View style={{ flexDirection: "row" }}>
            <Text style={styles.titleScreenText_part1}>Said</Text>
            <Text style={styles.titleScreenText_part2}>App</Text>
          </View>
          <View style={styles.espaco} />
          <Text>E-mail</Text>
          <TextInput
            placeholderTextColor="#00000046"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            placeholder="exemplo@dominio.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
          <View style={styles.espaco} />
          <Text>Senha</Text>
          <TextInput
            placeholderTextColor="#00000046"
            value={password}
            secureTextEntry
            onChangeText={setPassword}
            style={styles.input}
            placeholder="Insira sua senha aqui"
            autoCapitalize="none"
            autoComplete="password"
            onSubmitEditing={entrar}
          />
          <View style={styles.espaco} />
          <Button text="Concluir" onClick={entrar} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
