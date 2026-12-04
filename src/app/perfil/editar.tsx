import { Button } from "@/components/button";
import { DateField } from "@/components/dateField";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import {
  EditUser,
  getAvatarUrl,
  getUserLoggedInInfo,
  uploadProfilePicture,
} from "@/lib/databaseHandler";
import { deISOData } from "@/lib/datas";
import { aviso } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import * as ImagePicker from "expo-image-picker";
import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, TextInput, View } from "react-native";

const defaultProfilePicture = require("@/assets/images/default_profile_picture.png");

export default function EditarPerfil() {
  const [carregado, setCarregado] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [dataNasc, setDataNasc] = useState<Date>(new Date());
  const [dataAlterada, setDataAlterada] = useState(false);
  const [fotoAtual, setFotoAtual] = useState<string | null>(null); // url da foto já salva
  const [novaFotoUri, setNovaFotoUri] = useState<string | null>(null); // foto escolhida agora

  useEffect(() => {
    (async () => {
      const res = await getUserLoggedInInfo();
      if (res.success) {
        const u = res.data;
        setNewName(u.nome ?? "");
        setNewUserName(u.username ?? "");
        const nasc = deISOData(u.datanascimento);
        if (nasc) setDataNasc(nasc);
        setFotoAtual(getAvatarUrl(u.fotoperfil));
      }
      setCarregado(true);
    })();
  }, []);

  async function escolherImagem() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      aviso("Precisamos de permissão para acessar suas fotos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) setNovaFotoUri(result.assets[0].uri);
  }

  async function salvar() {
    if (!newName.trim() || !newUserName.trim()) {
      return aviso("Nome e nome de usuário não podem ficar vazios.");
    }
    try {
      const userID = await getUserID();

      let fotoperfil: string | null = null;
      if (novaFotoUri) {
        fotoperfil = await uploadProfilePicture(userID, novaFotoUri);
        if (!fotoperfil) return aviso("Erro ao enviar a foto. Perfil não foi salvo.");
      }

      const res = await EditUser(userID, {
        nome: newName,
        username: newUserName,
        fotoperfil,
        dataNasc: dataAlterada ? dataNasc : null,
      });
      if (!res.success) {
        const duplicado = (res.error as any)?.code === "23505";
        return aviso(duplicado ? "Esse nome de usuário já está em uso." : "Erro ao salvar o perfil.");
      }
      router.replace("/(tabs)/perfil");
    } catch (e) {
      console.log("Erro no updateProfile:", e);
      aviso("Erro inesperado ao salvar o perfil.");
    }
  }

  if (!carregado) return null;

  const imagem = novaFotoUri ?? fotoAtual;

  return (
    <ScrollView contentContainerStyle={ContainerStyles.centerContainer} keyboardShouldPersistTaps="handled">
      <View style={ContainerStyles.login}>
        <View style={HeaderStyles.header}>
          <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/(tabs)/perfil"}>
            ← Voltar
          </Link>
          <Text>{"\n"}</Text>
        </View>
        <Text>Nome</Text>
        <TextInput style={styles.input} value={newName} onChangeText={setNewName} />
        <Text>{"\n"}</Text>
        <Text>Nome de Usuario</Text>
        <TextInput
          style={styles.input}
          value={newUserName}
          onChangeText={setNewUserName}
          autoCapitalize="none"
        />
        <Text>{"\n"}</Text>
        <Text>Foto de perfil</Text>
        <Image
          source={imagem ? { uri: imagem } : defaultProfilePicture}
          style={{ width: 100, height: 100, borderRadius: 50 }}
        />
        <Button text="Altere sua foto de perfil aqui" onClick={escolherImagem} />
        <Text>{"\n"}</Text>
        <Text>Data de nascimento</Text>
        <DateField
          value={dataNasc}
          onChange={(d) => {
            setDataNasc(d);
            setDataAlterada(true);
          }}
          maximumDate={new Date()}
        />
        <Text>{"\n"}</Text>
        <Button text="Alterar perfil" onClick={salvar} />
      </View>
    </ScrollView>
  );
}
