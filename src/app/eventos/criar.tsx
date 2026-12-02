import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import {
  createEvent,
  criarLocal,
  getGroupsLocalUserIsMemberInfo,
  getLocais,
} from "@/lib/databaseHandler";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { getUserID } from "../auth/authContext";
import { Evento } from "../interfaces/evento";
import { Grupo } from "../interfaces/grupo";
import { Local } from "../interfaces/local";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { SafeAreaView } from "react-native-safe-area-context";
import Mapa from "@/components/map";
import { useLocalizacao } from "@/components/useLocalização";
import { buscarPOI } from "@/lib/searchPoi";
import { Colors } from "@/components/colors";

export type Posicao = { latitude: number; longitude: number };

export default function CriarEvento() {
  const [open, setOpen] = useState(false);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [evento, setEvento] = useState<Evento | null>(null);
  const [dataHora, setDataHora] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [showPicker2, setShowPicker2] = useState(false);
  const [grupos, setGrupos] = useState<Grupo[] | []>([]);
  const [value, setValue] = useState(0);
  const [itemsGrupos, setGruposItems] = useState([
    { label: "Selecione um grupo", value: "" },
  ]);
  const [loading, setLoading] = useState(true);
  const [userID, setUserId] = useState("");

  // locais
  const [localValue, setLocalValue] = useState<number>(0);
  const [mostrarNovoLocal, setMostrarNovoLocal] = useState(false);
  const [novoLocalNome, setNovoLocalNome] = useState("");
  const [novoLocalDescricao, setNovoLocalDescricao] = useState("");
  const [lngLat, setLngLat] = useState<Posicao>();
  const { coords, erro } = useLocalizacao();
  const [nomesPOI, setNomesPOI] = useState<string[]>([]);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const resultado = await getGroupsLocalUserIsMemberInfo();
        setGrupos(resultado);

        var gruposArray = resultado.map((grupo: Grupo) => ({
          label: grupo.nome,
          value: grupo.id,
        }));
        const usID = await getUserID();
        setUserId(usID);
        setGruposItems(gruposArray as any);
      } catch (error) {
        console.log("erro: " + error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [setGrupos]);

  async function adicionarNovoLocal() {
    const resultado = await criarLocal(novoLocalNome, novoLocalDescricao, lngLat?.latitude, lngLat?.longitude)
    if (!resultado.success) {
      alert("Erro ao criar local: " + JSON.stringify(resultado.error));
      return;
    }
    setLocalValue(resultado.data.id);
    setNovoLocalNome("");
    setNovoLocalDescricao("");
    setMostrarNovoLocal(false);
    return resultado.data.localid
  }

  async function selecionarPonto(posicao: Posicao, nomes?: string[]) {
    setLngLat(posicao);
    setNomesPOI(nomes ?? []);
  
    let lista = nomes;
    if (lista === undefined) {
      // web: o mapa não tem POIs, busca na API
      setBuscando(true);
      try {
        lista = await buscarPOI(posicao.latitude, posicao.longitude);
        setNomesPOI(lista);
      } catch (e) {
        console.log("erro ao buscar POI", e);
        lista = [];
      } finally {
        setBuscando(false);
      }
    }
  
    if (lista.length === 0) {
      setNovoLocalNome("");
      setMostrarNovoLocal(true);
    }
  }

  async function CreateEvent(descricao: string, value: number, userID: string, datahora: string) {
    const localID:number = await adicionarNovoLocal()
    await createEvent(descricao, value, userID, datahora, localID);
    router.push("/(tabs)/eventos");
  }


  return (
    <SafeAreaView style={ContainerStyles.normalContainer}>
      <View style={{ flex: 1}}>
      <Link style={{ paddingTop: 10, fontWeight: "500", fontSize: 20 }} href={"/(tabs)/eventos"}>
            ← Voltar
          </Link>
          <Text style={{fontSize: 32, fontFamily: "Quicksand_400Regular", fontWeight: "bold"}}>Criação de evento</Text>
          {erro ? <Text>{erro}</Text>
            : coords ? <Mapa coords={coords} aoSelecionar={selecionarPonto}/> 
            : <ActivityIndicator style={{ flex: 1 }} />}
            <Text style={{ fontSize: 11, padding: 4 }} onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}>© OpenStreetMap contributors</Text>
        </View>
      <View style={{ flex: 1, padding: 1}}>

        {buscando && <ActivityIndicator />}
        {nomesPOI.map((n) => (
          <Pressable
            key={n}
            onPress={() => {
              setNovoLocalNome(n);
              setMostrarNovoLocal(true);
            }}
          >
            <Text style={{ padding: 10 }}>📍 {n}</Text>
          </Pressable>
        ))}
        <Text>{"\n"}</Text>
        <ScrollView contentContainerStyle={ContainerStyles.formContainer}>
          <Text>Descrição do evento</Text>
          <TextInput
            value={descricao}
            onChangeText={setDescricao}
            style={styles.multilineInput}
            multiline
            numberOfLines={4}
            maxLength={200}
          ></TextInput>
          <Text>{"\n"}</Text>
          <Text>Grupo do evento</Text>
          <GroupDropDown
            key="dropdown-grupo"
            open={open as any}
            value={value}
            items={itemsGrupos as any}
            setOpen={setOpen}
            setValue={setValue}
            setItems={setGruposItems as any}
          />
          <Text>{"\n"}</Text>
          <Text>Local do evento</Text>
          <Text>{"\n"}</Text>
          <Button
            text={
              mostrarNovoLocal ? "Cancelar novo local" : "+ Cadastrar novo local"
            }
            onClick={() => setMostrarNovoLocal(!mostrarNovoLocal)}
          />

          {mostrarNovoLocal && (
            <View style={{ width: "100%", marginTop: 10 }}>
              <Text>Nome do novo local</Text>
              <TextInput
                value={novoLocalNome}
                onChangeText={setNovoLocalNome}
                style={styles.input}
              />
              <Text>{"\n"}</Text>
              <Text>Descrição</Text>
              <TextInput
                value={novoLocalDescricao}
                onChangeText={setNovoLocalDescricao}
                style={styles.multilineInput}
                multiline
                numberOfLines={3}
                maxLength={200}
              />
              <Text>{"\n"}</Text>
            </View>
          )}

          <View>
            <Text>{"\n"}</Text>
            <Text>Data e hora</Text>
            {Platform.OS === "web" ? (
              <input
                type="datetime-local"
                onChange={(e) => setDataHora(new Date(e.target.value))}
                style={{
                  height: 40,
                  width: 200,
                  borderRadius: 10,
                  border: "1px solid #000",
                }}
              />
            ) : (
              <>
                <Button
                  text={dataHora.toLocaleDateString()}
                  onClick={() => setShowPicker(true)}
                />
                {showPicker && (
                  <View>
                    <DateTimePicker
                      value={dataHora || new Date()}
                      mode="date"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onValueChange={(event, selectedDate) => {
                        setShowPicker(false);
                        if (selectedDate) setDataHora(selectedDate);
                        setShowPicker2(true);
                      }}
                      onDismiss={() => setOpen(false)}
                    />
                  </View>
                )}
                <Button
                  text={dataHora.toLocaleTimeString()}
                  onClick={() => setShowPicker2(true)}
                />
                {showPicker2 && (
                  <DateTimePicker
                    value={dataHora || new Date()}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onValueChange={(event, selectedDate) => {
                      setShowPicker(false);
                      if (selectedDate) setDataHora(selectedDate);
                      setShowPicker2(false);
                    }}
                    onDismiss={() => setOpen(false)}
                  />
                )}
              </>
            )}
          </View>
          <Text>{"\n"}</Text>
          <Button
            text="Criar evento"
            onClick={() => {
              CreateEvent(descricao, value, userID, dataHora.toISOString());
            }
            }
          />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
interface GroupDropDownProps {
  open: boolean;
  value: any;
  items: { label: string; value: any }[];
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setValue: React.Dispatch<React.SetStateAction<any>>;
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
}

export function GroupDropDown({
  open,
  value,
  items,
  setOpen,
  setValue,
  setItems,
}: GroupDropDownProps) {
  return (
    <DropDownPicker
      open={open}
      value={value}
      items={items}
      setOpen={setOpen}
      setValue={setValue}
      setItems={setItems}
    />
  );
}
