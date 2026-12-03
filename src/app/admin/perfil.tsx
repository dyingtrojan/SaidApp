import { Sombras } from "@/components/shadows";
import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { banirUsuario, getAllUsers, podeModerar } from "@/lib/databaseHandler";
import { aviso, confirmar } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { router } from "expo-router";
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
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Usuários" subtitulo="Remover contas que violam as regras" voltarPara="/(tabs)/perfil" />
      <ScrollView contentContainerStyle={ContainerStyles.telaConteudo}>
        {usuarios.map((usuario) => (
          <View
            key={usuario.id}
            style={{
              padding: 16,
              marginBottom: 12,
              borderRadius: 16,
              backgroundColor: Colors.branco,
              ...Sombras.leve,
            }}
          >
            <Text style={{ marginBottom: 12 }}>
              {usuario.nome} (@{usuario.username})
            </Text>
            <Button text="Banir / Remover conta" onClick={() => banir(usuario)} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
