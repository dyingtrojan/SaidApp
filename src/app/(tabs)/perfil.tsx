import { Colors } from "@/components/colors";
import { HeaderButton } from "@/components/headerButton";
import { NotApparentButton } from "@/components/notApparentButton";
import { Sombras } from "@/components/shadows";
import { styles } from "@/components/styles";
import {
  getAvatarUrl,
  getInterestsOfUser,
  getUserLoggedInInfo,
  podeModerar,
} from "@/lib/databaseHandler";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { logOut } from "../auth/authContext";
import { Interesse } from "../interfaces/interesse";
import { Usuarios } from "../interfaces/usuarios";

const defaultProfilePicture = require("@/assets/images/default_profile_picture.png");

export default function Perfil() {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<Usuarios | null>(null);
  const [interesses, setInteresses] = useState<Interesse[]>([]);
  const [moderador, setModerador] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      (async () => {
        const resultado = await getUserLoggedInInfo();
        if (!ativo || !resultado.success) return;
        const usuario = resultado.data;
        setData(usuario);
        const [ints, mod] = await Promise.all([
          getInterestsOfUser(usuario.id),
          podeModerar(usuario.id),
        ]);
        if (!ativo) return;
        setInteresses(ints);
        setModerador(mod);
      })();
      return () => {
        ativo = false;
      };
    }, []),
  );

  const foto = getAvatarUrl(data?.fotoperfil);

  return (
    <ScrollView style={{ backgroundColor: Colors.light }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[local.hero, { paddingTop: insets.top + 24 }]}>
        <Image source={foto ? { uri: foto } : defaultProfilePicture} style={local.avatar} />
        <Text style={local.nome}>{data?.nome}</Text>
        <Text style={local.username}>@{data?.username}</Text>
        <View style={local.botoes}>
          <HeaderButton variant="claro" icon="create-outline" text="Editar perfil" onClick={() => router.push("/perfil/editar")} />
          {moderador && (
            <HeaderButton variant="claro" icon="shield-checkmark-outline" text="Moderação" onClick={() => router.push("/admin/perfil")} />
          )}
          <HeaderButton variant="claro" icon="log-out-outline" text="Sair" onClick={logOut} />
        </View>
      </View>

      <View style={local.cartao}>
        <Text style={styles.secao}>Interesses</Text>
        {interesses.length === 0 ? (
          <Text style={{ marginTop: 8 }}>Você ainda não escolheu interesses.</Text>
        ) : (
          <View style={local.chips}>
            {interesses.map((interesse) => (
              <Text key={interesse.id} style={local.chip}>
                {interesse.nome}
              </Text>
            ))}
          </View>
        )}
        <View style={{ height: 16 }} />
        <NotApparentButton text="Adicionar interesse" onClick={() => router.push("/perfil/interesses")} />
      </View>
    </ScrollView>
  );
}

const local = StyleSheet.create({
  hero: {
    backgroundColor: Colors.darkTeal,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    zIndex: 10,
    ...Sombras.media,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: Colors.branco,
    backgroundColor: Colors.branco,
    ...Sombras.forte,
  },
  nome: {
    marginTop: 12,
    color: Colors.branco,
    fontSize: 28,
    fontFamily: "Quicksand_700Bold",
    textAlign: "center",
  },
  username: {
    color: Colors.cream,
    fontSize: 16,
    fontFamily: "Quicksand_400Regular",
  },
  botoes: {
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  cartao: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    backgroundColor: Colors.branco,
    ...Sombras.leve,
  },
  chips: {
    marginTop: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: Colors.cream,
    color: Colors.darkTeal,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: "hidden",
    fontFamily: "Quicksand_600SemiBold",
  },
});
