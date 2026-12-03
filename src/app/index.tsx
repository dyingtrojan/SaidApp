import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { checkIfLogged } from "@/lib/session";
import { router } from "expo-router";
import { useEffect } from "react";
import { Image, Text, View } from "react-native";

export default function Index() {
  useEffect(() => {
    checkIfLogged().then((logado) => {
      if (logado) router.replace("/(tabs)");
    });
  }, []);

  return (
    <View style={ContainerStyles.centerContainer}>
      <Image
        style={{ width: 80, height: 80 }}
        resizeMode="contain"
        source={require("@/assets/images/saidapp_nobackground.png")}
      />
      <View style={{ flexDirection: "row" }}>
        <Text style={styles.titleScreenText_part1}>Said</Text>
        <Text style={styles.titleScreenText_part2}>App</Text>
      </View>
      <View style={styles.espaco} />
      <Text style={{ textAlign: "center" }}>
        Marque saídas com seus amigos,{"\n"}crie novas amizades{"\n"}e crie memórias que ficarão marcadas.
      </Text>
      <View style={styles.buttons}>
        <Button text="Criar conta" onClick={() => router.push("/auth/cadastro")} />
        <Button text="Fazer Login" onClick={() => router.push("/auth/login")} />
      </View>
    </View>
  );
}
