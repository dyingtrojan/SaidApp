import { Text, View } from "react-native";


type InteresseCardProps = {
  id: number;
  nome: string;
  pos_x?: number;
  pos_y?: number;
};

export function InteresseCard(props: InteresseCardProps) {
  return (
    <View>
      <Text>{props.nome}</Text>
    </View>
  );
}
