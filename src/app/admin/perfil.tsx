import { Button } from "@/components/button";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { banirUsuario, getAllUsers, podeModerar } from "@/lib/databaseHandler";
import { aviso, confirmar } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Usuarios } from "../interfaces/usuarios";

export default function ModeracaoUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuarios[]>([]);

  useEffect(() => {
    (async () => {
      const meuId = await getUserID();
      if (!(await podeModerar(meuId))) {
        aviso("Você não tem permissão para acessar essa página.");
        router.replace("/(tabs)/perfil");
        return;
      }
      const resultado = await getAllUsers();
      if (resultado.success) setUsuarios(resultado.data.filter((u) => u.id !== meuId));
    })();
  }, []);

  async function banir(usuario: Usuarios) {
    if (!(await confirmar(`Remover ${usuario.nome}?`))) return;
    const res = await banirUsuario(usuario.id);
    if (!res.success) return aviso("Não foi possível remover a conta.");
    setUsuarios((prev) => prev.filter((u) => u.id !== usuario.id));
  }

  return (
    <View style={ContainerStyles.centerContainer}>
      <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/(tabs)/perfil"}>
        ← Voltar
      </Link>
      <Text>{"\n"}</Text>
      <ScrollView style={{ width: "100%" }}>
        {usuarios.map((usuario) => (
          <View
            key={usuario.id}
            style={{
              borderWidth: 1,
              borderColor: "#666565",
              borderRadius: 10,
              padding: 10,
              marginBottom: 10,
            }}
          >
            <Text>
              {usuario.nome} (@{usuario.username})
            </Text>
            <Button text="Banir / Remover conta" onClick={() => banir(usuario)} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
