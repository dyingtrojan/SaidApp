import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "./colors";
import { Sombras } from "./shadows";

type ButtonProp = {
  text: string;
  onClick: () => unknown;
  disabled?: boolean;
};

export function Button(props: ButtonProp) {
  const [ocupado, setOcupado] = useState(false);

  async function aoPressionar() {
    if (ocupado || props.disabled) return;
    setOcupado(true);
    try {
      await props.onClick();
    } finally {
      setOcupado(false);
    }
  }

  const inativo = ocupado || props.disabled;
  return (
    <View style={[ButtonStyles.button, inativo && ButtonStyles.inativo]}>
      <Pressable style={ButtonStyles.pressable} onPress={aoPressionar} disabled={inativo}>
        <Text style={ButtonStyles.text}>{props.text}</Text>
      </Pressable>
    </View>
  );
}

const ButtonStyles = StyleSheet.create({
  text: {
    color: "white",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  button: {
    backgroundColor: Colors.darkTeal,
    borderRadius: 15,
    width: 200,
    minHeight: 60,
    marginBottom: 20,
    ...Sombras.leve,
  },
  inativo: {
    opacity: 0.6,
  },
  pressable: {
    width: "100%",
    minHeight: 60,
    justifyContent: "center",
    alignItems: "center",
  },
});
