import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { podeModerar } from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

export default function Index() {
  const [permitido, setPermitido] = useState(false);

  useEffect(() => {
    (async () => {
      if (!(await podeModerar(await getUserID()))) {
        aviso("Você não tem permissão para acessar essa página.");
        router.replace("/(tabs)/perfil");
        return;
      }
      setPermitido(true);
    })();
  }, []);

  if (!permitido) return null;
  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Moderação" subtitulo="Ferramentas para moderadores" voltarPara="/(tabs)/perfil" />
      <View style={[ContainerStyles.telaConteudo, { alignItems: "center" }]}>
        <Button text="Gerenciar usuários" onClick={() => router.push("/admin/perfil")} />
        <Button text="Voltar ao app" onClick={() => router.replace("/(tabs)/perfil")} />
      </View>
    </View>
  );
}
