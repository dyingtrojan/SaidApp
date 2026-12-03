import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "./colors";
import { Sombras } from "./shadows";

type ScreenHeaderProps = {
  titulo: string;
  subtitulo?: string;
  logo?: boolean;
  voltarPara?: Href;
  acoes?: ReactNode;
};

export function ScreenHeader({ titulo, subtitulo, logo, voltarPara, acoes }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  function voltar() {
    if (router.canGoBack()) router.back();
    else if (voltarPara) router.replace(voltarPara);
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.linha}>
        {voltarPara && (
          <Pressable
            onPress={voltar}
            style={({ pressed }) => [styles.voltar, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.branco} />
          </Pressable>
        )}
        <View style={styles.textos}>
          {logo ? (
            <Text style={styles.titulo} numberOfLines={1}>
              Said<Text style={{ color: Colors.carrotOrange }}>App</Text>
            </Text>
          ) : (
            <Text style={styles.titulo} numberOfLines={1}>
              {titulo}
            </Text>
          )}
          {subtitulo ? (
            <Text style={styles.subtitulo} numberOfLines={2}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        {acoes ? <View style={styles.acoes}>{acoes}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.darkTeal,
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    
    zIndex: 10,
    ...Sombras.media,
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  voltar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  textos: {
    flex: 1,
  },
  titulo: {
    color: Colors.branco,
    fontSize: 26,
    fontFamily: "Quicksand_700Bold",
  },
  subtitulo: {
    color: Colors.cream,
    fontSize: 13,
    fontFamily: "Quicksand_400Regular",
    marginTop: 2,
  },
  acoes: {
    flexDirection: "row",
    gap: 8,
  },
});
