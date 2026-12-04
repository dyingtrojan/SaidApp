import { Amizade } from "@/app/interfaces/amizade";
import { Usuarios } from "@/app/interfaces/usuarios";
import { getAvatarUrl } from "@/lib/databaseHandler";
import { Image, Text, View } from "react-native";
import { styles } from "./styles";

type AmizadeCardProps = {
  Amizade: Amizade;
  Usuario: Usuarios;
};

const defaultProfilePicture = require("@/assets/images/default_profile_picture.png");

export function AmizadeCard(props: AmizadeCardProps) {
  const url = getAvatarUrl(props.Usuario.fotoperfil);
  return (
    <View style={{ flexDirection: "row" }}>
      <Image
        source={url ? { uri: url } : defaultProfilePicture}
        style={{ width: 50, height: 50, borderRadius: 25, borderColor: "black", borderWidth: 1 }}
      />
      <View style={{ marginLeft: 20 }}>
        <Text style={styles.subtitle}>{props.Usuario.nome}</Text>
        <Text style={styles.subtitle2}>@{props.Usuario.username}</Text>
      </View>
    </View>
  );
}
