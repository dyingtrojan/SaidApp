import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { DateField } from "@/components/dateField";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import {
  deleteEvent,
  editEvent,
  getEvento,
  getGroupsLocalUserIsMemberInfo,
} from "@/lib/databaseHandler";
import { dataValida } from "@/lib/datas";
import { aviso, confirmar } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";

export default function EditarEvento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventoId = Number(id);

  const [autorizado, setAutorizado] = useState(false);
  const [open, setOpen] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [grupoId, setGrupoId] = useState<number | null>(null);
  const [itemsGrupos, setItemsGrupos] = useState<{ label: string; value: number }[]>([]);
  const [dataHora, setDataHora] = useState(new Date());

  useEffect(() => {
    (async () => {
      const [res, userId] = await Promise.all([getEvento(eventoId), getUserID()]);
      
      if (!res.success || res.data.usuariocriadorid !== userId) {
        aviso("Você não pode alterar este evento.");
        router.replace("/(tabs)/eventos");
        return;
      }
      const grupos = await getGroupsLocalUserIsMemberInfo();
      setItemsGrupos(grupos.map((g) => ({ label: g.nome, value: g.id })));
      setDescricao(res.data.descricao ?? "");
      setGrupoId(res.data.grupoid ?? null);
      const data = new Date(res.data.datahora);
      if (dataValida(data)) setDataHora(data);
      setAutorizado(true);
    })();
  }, [eventoId]);

  async function salvar() {
    if (!grupoId) return aviso("Selecione um grupo.");
    if (!descricao.trim()) return aviso("Escreva uma descrição para o evento.");
    if (!dataValida(dataHora)) return aviso("Data inválida.");
    const res = await editEvent(eventoId, {
      descricao,
      grupoid: grupoId,
      datahora: dataHora.toISOString(),
    });
    if (!res.success) return aviso("Erro ao editar o evento.");
    router.replace("/(tabs)/eventos");
  }

  async function apagar() {
    if (!(await confirmar("Deletar este evento? Isso não pode ser desfeito."))) return;
    const res = await deleteEvent(eventoId);
    if (!res.success) return aviso("Não foi possível deletar o evento.");
    router.replace("/(tabs)/eventos");
  }

  if (!autorizado) return null;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Editar evento" voltarPara="/(tabs)/eventos" />
      <ScrollView contentContainerStyle={ContainerStyles.telaConteudo} keyboardShouldPersistTaps="handled">
        <View style={ContainerStyles.formContainer}>
          <Text>Descrição</Text>
          <TextInput
            multiline
            style={styles.multilineInput}
            value={descricao}
            onChangeText={setDescricao}
            numberOfLines={4}
            maxLength={200}
          />
          <View style={styles.espaco} />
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
          <View style={styles.espaco} />
          <Text>Data e hora</Text>
          <DateField mode="datetime" value={dataHora} onChange={setDataHora} />
          <View style={styles.espaco} />
          <Button text="Alterar evento" onClick={salvar} />
          <Button text="DELETAR EVENTO" onClick={apagar} />
        </View>
      </ScrollView>
    </View>
  );
}
