import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { SelectItem } from "@/components/selectItem";
import { styles } from "@/components/styles";
import {
  addInterestOfUser,
  deleteInterestOfUser,
  getAllInterests,
  getInterestsWithName,
  getUserInterestIds,
} from "@/lib/databaseHandler";
import { aviso } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TextInput, View } from "react-native";
import { Interesse } from "../interfaces/interesse";

export default function InteressesPages() {
  const [busca, setBusca] = useState("");
  const [encontrados, setEncontrados] = useState<Interesse[]>([]);
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
    (async () => {
      const ids = await getUserInterestIds(await getUserID());
      setSelecionados(new Set(ids));
    })();
  }, []);

  
  useEffect(() => {
    let ativo = true;
    const termo = busca.trim();
    const t = setTimeout(async () => {
      const res = termo ? await getInterestsWithName(termo) : await getAllInterests();
      if (!ativo) return;
      setEncontrados(res.data ?? []);
      setLoading(false);
    }, 250);
    return () => {
      ativo = false;
      clearTimeout(t);
    };
  }, [busca]);

  async function alternar(interesse: Interesse) {
    const tinha = selecionados.has(interesse.id);
    
    setSelecionados((s) => {
      const n = new Set(s);
      tinha ? n.delete(interesse.id) : n.add(interesse.id);
      return n;
    });
    const res = tinha
      ? await deleteInterestOfUser(interesse.id)
      : await addInterestOfUser(interesse.id);
    if (!res.success) {
      aviso("Não foi possível atualizar o interesse.");
      setSelecionados((s) => {
        const n = new Set(s);
        tinha ? n.add(interesse.id) : n.delete(interesse.id);
        return n;
      });
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader
        titulo="Interesses"
        subtitulo="Toque para marcar ou desmarcar"
        voltarPara="/(tabs)/perfil"
      />
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <TextInput
          style={[styles.input, { backgroundColor: Colors.branco }]}
          placeholder="Digite o nome do seu interesse (Música)"
          value={busca}
          onChangeText={setBusca}
          placeholderTextColor={"#9d9d9d"}
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      >
        {loading ? (
          <ActivityIndicator style={{ marginTop: 16 }} />
        ) : encontrados.length === 0 ? (
          <Text style={{ marginTop: 16 }}>Nenhum interesse encontrado. Que tal criar um?</Text>
        ) : (
          encontrados.map((interesse) => (
            <SelectItem
              key={interesse.id}
              text={interesse.nome}
              selected={selecionados.has(interesse.id)}
              onToggle={() => alternar(interesse)}
            />
          ))
        )}
        <View style={styles.espaco} />
        <Button text="Criar interesse" onClick={() => router.push("/perfil/criarInteresse")} />
      </ScrollView>
    </View>
  );
}
