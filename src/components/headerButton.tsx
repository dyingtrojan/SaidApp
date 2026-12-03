import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";
import { Colors } from "./colors";
import { Sombras } from "./shadows";

type ButtonProp = {
  text: string;
  onClick: () => unknown;
  icon?: string; //ionicons
  variant?: "primario" | "claro";
};

export function HeaderButton(props: ButtonProp) {
  const primario = props.variant === "primario";
  const claro = props.variant === "claro";
  const corTexto = primario ? Colors.branco : Colors.darkTeal;

  return (
    <Pressable
      onPress={props.onClick}
      accessibilityRole="button"
      style={({ pressed }) => [
        style.container,
        primario && style.primario,
        claro && style.claro,
        pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
      ]}
    >
      {props.icon ? <Ionicons name={props.icon as any} size={18} color={corTexto} /> : null}
      <Text style={[style.text, { color: corTexto }]}>{props.text}</Text>
    </Pressable>
  );
}

const style = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: Colors.branco,
    ...Sombras.leve,
  },
  primario: {
    backgroundColor: Colors.carrotOrange,
  },
  claro: {
    backgroundColor: Colors.cream,
  },
  text: {
    fontFamily: "Quicksand_600SemiBold",
    fontSize: 14,
    textAlign: "center",
  },
});
