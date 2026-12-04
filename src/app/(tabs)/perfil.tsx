import { Colors } from "@/components/colors";
import { HeaderButton } from "@/components/headerButton";
import { NotApparentButton } from "@/components/notApparentButton";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import {
  getAvatarUrl,
  getInterestsOfUser,
  getUserLoggedInInfo,
  podeModerar,
} from "@/lib/databaseHandler";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { logOut } from "../auth/authContext";
import { Interesse } from "../interfaces/interesse";
import { Usuarios } from "../interfaces/usuarios";

const defaultProfilePicture = require("@/assets/images/default_profile_picture.png");

export default function Perfil() {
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
    <ScrollView>
      <SafeAreaView style={ContainerStyles.normalContainer}>
        <View style={HeaderStyles.trueHeader}>
          <View>
            <Image
              source={foto ? { uri: foto } : defaultProfilePicture}
              style={{ width: 100, height: 100, borderRadius: 50, borderColor: Colors.light, borderWidth: 2 }}
            />
            <Text style={styles.title}>{data?.nome}</Text>
            <Text style={styles.subtitle}>@{data?.username}</Text>
            <Text>{"\n"}</Text>
            <View style={styles.buttonProfileEdit}>
              <HeaderButton
                text="Editar perfil"
                onClick={() => router.push("/perfil/editar")}
              />
              {moderador && (
                <HeaderButton text="Moderação" onClick={() => router.push("/admin/perfil")} />
              )}
              <HeaderButton text="Sair" onClick={logOut} />
            </View>
          </View>
        </View>

        <View style={{ flex: 5, padding: 20 }}>
          <Text style={styles.subtitle}>Interesses</Text>
          {interesses.length === 0 ? (
            <Text>Você ainda não escolheu interesses.</Text>
          ) : (
            interesses.map((interesse) => <Text key={interesse.id}>· {interesse.nome}</Text>)
          )}
          <Text>{"\n"}</Text>
          <NotApparentButton
            text="Adicionar interesse"
            onClick={() => router.push("/perfil/interesses")}
          />
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}
