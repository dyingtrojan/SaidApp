import { Alert, Platform } from "react-native";

export function aviso(mensagem: string, titulo = "SaidApp") {
  if (Platform.OS === "web") {
    window.alert(mensagem);
    return;
  }
  Alert.alert(titulo, mensagem);
}

export function confirmar(mensagem: string, titulo = "Confirmar"): Promise<boolean> {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(mensagem));
  }
  return new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: "Cancelar", style: "cancel", onPress: () => resolve(false) },
        { text: "Confirmar", style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
