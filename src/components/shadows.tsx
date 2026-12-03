import { Platform, ViewStyle } from "react-native";

const COR_SOMBRA = "#0b3c49";


function sombra(offsetY: number, opacidade: number, raio: number, elevation: number): ViewStyle {
  if (Platform.OS === "web") {
    return {
      boxShadow: `0px ${offsetY}px ${raio * 2}px rgba(11, 60, 73, ${opacidade})`,
    } as ViewStyle;
  }
  return {
    shadowColor: COR_SOMBRA,
    shadowOffset: { width: 0, height: offsetY },
    shadowOpacity: opacidade,
    shadowRadius: raio,
    elevation,
  };
}

export const Sombras = {
  leve: sombra(2, 0.12, 4, 2),
  media: sombra(4, 0.2, 8, 6),
  forte: sombra(8, 0.25, 14, 10),
};
