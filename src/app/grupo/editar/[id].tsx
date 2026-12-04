import { Colors } from "@/components/colors";
import { ScreenHeader } from "@/components/screenHeader";
import { Button } from "@/components/button";
import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import {
  addInterestsToGroup,
  deleteGroup,
  editarGrupo,
  getGroup,
  getGroupInterestsInfo,
  getInterestsOfUser,
} from "@/lib/databaseHandler";
import { aviso, confirmar } from "@/lib/dialogs";
import { getUserID } from "@/lib/session";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";

type Item = { label: string; value: number };

export default function EditarGrupo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const grupoId = Number(id);

  const [autorizado, setAutorizado] = useState(false);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<number[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");

  useEffect(() => {
    let ativo = true;
    (async () => {
      const [resGrupo, userId] = await Promise.all([getGroup(grupoId), getUserID()]);
      
      if (!resGrupo.success || resGrupo.data.usuariocriadorid !== userId) {
        aviso("Você não pode alterar este grupo.");
        router.replace("/(tabs)/grupos");
        return;
      }
      const [meus, doGrupo] = await Promise.all([
        getInterestsOfUser(userId),
        getGroupInterestsInfo(grupoId),
      ]);
      if (!ativo) return;

      
      const todos = new Map<number, string>();
      [...meus, ...doGrupo].forEach((i) => todos.set(i.id, i.nome));
      setItems([...todos].map(([valor, label]) => ({ label, value: valor })));
      setValue(doGrupo.map((i) => i.id));
      setNome(resGrupo.data.nome);
      setDescricao(resGrupo.data.descricao ?? "");
      setAutorizado(true);
    })();
    return () => {
      ativo = false;
    };
  }, [grupoId]);

  async function salvar() {
    if (!nome.trim()) return aviso("O grupo precisa de um nome.");
    const resGrupo = await editarGrupo(grupoId, nome, descricao);
    if (!resGrupo.success) return aviso("Erro ao editar o grupo.");
    const resInt = await addInterestsToGroup(grupoId, value);
    if (!resInt.success) return aviso("O grupo foi salvo, mas houve erro ao salvar os interesses.");
    router.replace("/(tabs)/grupos");
  }

  async function apagar() {
    if (!(await confirmar("Deletar este grupo e todos os eventos dele? Isso não pode ser desfeito."))) return;
    const res = await deleteGroup(grupoId);
    if (!res.success) return aviso("Não foi possível deletar o grupo.");
    router.replace("/(tabs)/grupos");
  }

  if (!autorizado) return null;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.light }}>
      <ScreenHeader titulo="Editar grupo" voltarPara="/(tabs)/grupos" />
      <ScrollView contentContainerStyle={ContainerStyles.telaConteudo} keyboardShouldPersistTaps="handled">
        <View style={ContainerStyles.formContainer}>
          <Text>Nome</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} maxLength={60} />
          <View style={styles.espaco} />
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
          <Text>Interesses do grupo</Text>
          <DropDownPicker
            multiple
            min={0}
            max={20}
            open={open}
            value={value}
            items={items}
            setOpen={setOpen}
            setValue={setValue}
            setItems={setItems}
            listMode="SCROLLVIEW"
            placeholder="Selecione interesses"
          />
          <View style={styles.espaco} />
          <Button text="Alterar grupo" onClick={salvar} />
          <Button text="DELETAR GRUPO" onClick={apagar} />
        </View>
      </ScrollView>
    </View>
  );
}
