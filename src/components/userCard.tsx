import { getAvatarUrl } from "@/lib/databaseHandler";
import { Image, Text, View } from "react-native";
import { styles } from "./styles";

type UserCardProps = {
  id?: string;
  nome: string;
  username: string;
  fotoperfil?: string | null;
};

const defaultProfilePicture = require("@/assets/images/default_profile_picture.png");

export function UserCard(props: UserCardProps) {
  const url = getAvatarUrl(props.fotoperfil);
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Image
        source={url ? { uri: url } : defaultProfilePicture}
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          borderColor: "black",
          borderWidth: 1,
        }}
      />
      <View style={{ marginLeft: 20, flexShrink: 1 }}>
        <Text style={styles.subtitle}>{props.nome}</Text>
        <Text style={styles.subtitle2}>@{props.username}</Text>
      </View>
    </View>
  );
}
