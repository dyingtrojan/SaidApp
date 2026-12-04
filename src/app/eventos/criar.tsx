import { Button } from "@/components/button";
import { Colors } from "@/components/colors";
import { DateField } from "@/components/dateField";
import Mapa from "@/components/map";
import type { Posicao } from "@/components/map";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { useLocalizacao } from "@/components/useLocalizacao";
import { createEvent, criarLocal, getGroupsLocalUserIsMemberInfo } from "@/lib/databaseHandler";
import { dataValida } from "@/lib/datas";
import { aviso } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { buscarPOI } from "@/lib/searchPoi";
import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { SafeAreaView } from "react-native-safe-area-context";

export type { Posicao };

function dataInicial() {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return d;
}

export default function CriarEvento() {
  const [descricao, setDescricao] = useState("");
  const [dataHora, setDataHora] = useState(dataInicial());

  // grupo
  const [open, setOpen] = useState(false);
  const [grupoId, setGrupoId] = useState<number | null>(null);
  const [itemsGrupos, setItemsGrupos] = useState<{ label: string; value: number }[]>([]);

  // local (opcional): só é criado no banco se o usuário realmente escolher um ponto
  const [mostrarLocal, setMostrarLocal] = useState(false);
  const [localNome, setLocalNome] = useState("");
  const [localDescricao, setLocalDescricao] = useState("");
  const [posicao, setPosicao] = useState<Posicao>();
  const [nomesPOI, setNomesPOI] = useState<string[]>([]);
  const [buscando, setBuscando] = useState(false);
  const { coords, erro } = useLocalizacao();

  useEffect(() => {
    getGroupsLocalUserIsMemberInfo().then((grupos) =>
      setItemsGrupos(grupos.map((g) => ({ label: g.nome, value: g.id }))),
    );
  }, []);

  async function selecionarPonto(pos: Posicao, nomes?: string[]) {
    setPosicao(pos);
    let lista = nomes;
    if (lista === undefined) {
      setBuscando(true);
      try {
        lista = await buscarPOI(pos.latitude, pos.longitude);
      } catch (e) {
        console.log("erro ao buscar POI", e);
        lista = [];
      } finally {
        setBuscando(false);
      }
    }
    const nomesFinais = lista ?? [];
    setNomesPOI(nomesFinais);
    setLocalNome(nomesFinais[0] ?? "");
    setMostrarLocal(true);
  }

  async function criar() {
    if (!grupoId) return aviso("Selecione o grupo do evento.");
    if (!descricao.trim()) return aviso("Escreva uma descrição para o evento.");
    if (!dataValida(dataHora) || dataHora.getTime() <= Date.now()) {
      return aviso("Escolha uma data e hora no futuro.");
    }

    let localid: number | null = null;
    if (mostrarLocal) {
      if (!localNome.trim()) return aviso("Dê um nome ao local ou cancele o novo local.");
      const resLocal = await criarLocal(localNome, localDescricao, posicao?.latitude, posicao?.longitude);
      if (!resLocal.success) return aviso("Erro ao criar o local.");
      localid = resLocal.data.localid;
    }

    const userID = await getUserID();
    const res = await createEvent(descricao, grupoId, userID, dataHora.toISOString(), localid);
    if (!res.success) return aviso("Erro ao criar o evento.");
    router.replace("/(tabs)/eventos");
  }

  return (
    <SafeAreaView style={ContainerStyles.normalContainer}>
      <View style={{ flex: 1 }}>
        <Link style={{ paddingTop: 10, fontWeight: "500", fontSize: 20 }} href={"/(tabs)/eventos"}>
          ← Voltar
        </Link>
        <Text style={{ fontSize: 32, fontFamily: "Quicksand_400Regular", fontWeight: "bold" }}>
          Criação de evento
        </Text>
        {erro ? (
          <Text>{erro}. Você ainda pode criar o evento sem local.</Text>
        ) : coords ? (
          <Mapa coords={coords} aoSelecionar={selecionarPonto} />
        ) : (
          <ActivityIndicator style={{ flex: 1 }} />
        )}
        <Text
          style={{ fontSize: 11, padding: 4 }}
          onPress={() => Linking.openURL("https://www.openstreetmap.org/copyright")}
        >
          © OpenStreetMap contributors
        </Text>
      </View>
      <View style={{ flex: 1, padding: 1 }}>
        {buscando && <ActivityIndicator />}
        {nomesPOI.map((n) => (
          <Pressable key={n} onPress={() => setLocalNome(n)}>
            <Text style={{ padding: 10 }}>📍 {n}</Text>
          </Pressable>
        ))}
        <Text>{"\n"}</Text>
        <ScrollView contentContainerStyle={ContainerStyles.formContainer} keyboardShouldPersistTaps="handled">
          <Text>Descrição do evento</Text>
          <TextInput
            value={descricao}
            onChangeText={setDescricao}
            style={styles.multilineInput}
            multiline
            numberOfLines={4}
            maxLength={200}
          />
          <Text>{"\n"}</Text>
          <Text>Grupo do evento</Text>
          <DropDownPicker
            open={open}
            value={grupoId}
            items={itemsGrupos}
            setOpen={setOpen}
            setValue={setGrupoId}
            setItems={setItemsGrupos}
            listMode="SCROLLVIEW"
            placeholder="Selecione um grupo"
          />
          <Text>{"\n"}</Text>
          <Text>Local do evento</Text>
          {!mostrarLocal ? (
            <Text>Toque no mapa para escolher um local (opcional).</Text>
          ) : (
            <View style={{ width: "100%", marginTop: 10 }}>
              <Text>Nome do local</Text>
              <TextInput value={localNome} onChangeText={setLocalNome} style={styles.input} />
              <Text>{"\n"}</Text>
              <Text>Descrição</Text>
              <TextInput
                value={localDescricao}
                onChangeText={setLocalDescricao}
                style={styles.multilineInput}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
              <Text>{"\n"}</Text>
              <Button text="Remover local" onClick={() => setMostrarLocal(false)} />
            </View>
          )}
          <View>
            <Text>{"\n"}</Text>
            <Text>Data e hora</Text>
            <DateField mode="datetime" value={dataHora} onChange={setDataHora} minimumDate={new Date()} />
          </View>
          <Text>{"\n"}</Text>
          <Button text="Criar evento" onClick={criar} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
