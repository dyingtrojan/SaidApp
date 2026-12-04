import { signUpNewUser } from "@/app/auth/authContext";
import { Button } from "@/components/button";
import { DateField } from "@/components/dateField";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { aviso } from "@/lib/dialogs";
import { Link, router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function dataPadrao() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d;
}

export default function CadastroPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [userName, setUserName] = useState("");
  const [dataNasc, setDataNasc] = useState(dataPadrao());

  async function cadastrar() {
    if (!nome.trim() || !email.trim() || !userName.trim() || !senha) {
      aviso("Preencha todos os campos.");
      return;
    }
    if (senha.length < 6) {
      aviso("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (dataNasc > new Date()) {
      aviso("A data de nascimento não pode estar no futuro.");
      return;
    }
    const res = await signUpNewUser(nome, email.trim(), senha, userName, dataNasc);
    if (res.success) {
      router.replace("/(tabs)");
    } else {
      aviso((res.error as any)?.message ?? "Não foi possível criar a conta.");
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
          <Text>Nome</Text>
          <TextInput
            style={styles.input}
            placeholderTextColor="#00000046"
            placeholder="Nome"
            value={nome}
            onChangeText={setNome}
          />
          <View style={styles.espaco} />
          <Text>Nome de usuário</Text>
          <TextInput
            value={userName}
            placeholderTextColor="#00000046"
            onChangeText={setUserName}
            style={styles.input}
            placeholder="@nome_de_usuario"
            autoCapitalize="none"
          />
          <View style={styles.espaco} />
          <Text>E-mail</Text>
          <TextInput
            value={email}
            placeholderTextColor="#00000046"
            autoComplete="email"
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={setEmail}
            style={styles.input}
            placeholder="exemplo@dominio.com"
          />
          <View style={styles.espaco} />
          <Text>Data de nascimento</Text>
          <DateField value={dataNasc} onChange={setDataNasc} maximumDate={new Date()} />
          <View style={styles.espaco} />
          <Text>Senha</Text>
          <TextInput
            value={senha}
            placeholderTextColor="#00000046"
            onChangeText={setSenha}
            secureTextEntry
            autoCapitalize="none"
            style={styles.input}
            placeholder="Mínimo de 6 caracteres"
          />
          <View style={styles.espaco} />
          <Button text="Concluir" onClick={cadastrar} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
