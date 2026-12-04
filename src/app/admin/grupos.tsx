import { Button } from "@/components/button";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { deleteGroup, getAllGroups, isAdministrador } from "@/lib/databaseHandler";
import { aviso, confirmar } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { Grupo } from "../interfaces/grupo";

export default function AdminGrupos() {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!(await isAdministrador(await getUserID()))) {
        aviso("Apenas administradores podem acessar essa página.");
        router.replace("/(tabs)/perfil");
        return;
      }
      const res = await getAllGroups();
      if (res.success) setGrupos(res.data);
      setLoading(false);
    })();
  }, []);

  async function apagar(grupo: Grupo) {
    if (!(await confirmar(`Deletar o grupo "${grupo.nome}" e todos os eventos dele? Isso não pode ser desfeito.`))) return;
    const res = await deleteGroup(grupo.id);
    if (!res.success) return aviso("Não foi possível deletar o grupo. Confira as permissões (RLS) no Supabase.");
    setGrupos((prev) => prev.filter((g) => g.id !== grupo.id));
  }

  return (
    <View style={ContainerStyles.centerContainer}>
      <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/(tabs)/perfil"}>
        ← Voltar
      </Link>
      <Text>{"\n"}</Text>
      <ScrollView style={{ width: "100%" }}>
        {loading ? (
          <ActivityIndicator />
        ) : grupos.length === 0 ? (
          <Text>Nenhum grupo cadastrado.</Text>
        ) : (
          grupos.map((grupo) => (
            <View
              key={grupo.id}
              style={{
                borderWidth: 1,
                borderColor: "#666565",
                borderRadius: 10,
                padding: 10,
                marginBottom: 10,
              }}
            >
              <Text>{grupo.nome}</Text>
              {!!grupo.descricao && <Text>{grupo.descricao}</Text>}
              <Button text="Deletar grupo" onClick={() => apagar(grupo)} />
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
