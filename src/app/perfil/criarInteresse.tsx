import { styles } from "@/components/styles";
import { ContainerStyles } from "@/components/styles/containerStyles";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import Slider from '@expo/ui/community/slider';
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { createInterest } from "@/lib/databaseHandler";
import { HeaderStyles } from "@/components/styles/headerStyles";
import { Link, router } from "expo-router";

export default function CriarInteresse() {
    const [nome, setNome] = useState("");
    const [quietude, setQuietude] = useState(0);
    const [comLevels, setComLevels] = useState(0);

    return (
        <SafeAreaView style={ContainerStyles.normalContainer}>
            <View style={HeaderStyles.header}>
                <Text style={styles.title}>Criação de interesse</Text>
                <Link style={{ fontWeight: "500", fontSize: 20 }} href={"/perfil/interesses"}>
                    ← Voltar
                </Link>
            </View>
            <View style={ContainerStyles.formContainer}>
                <Text>Nome do novo interesse</Text>
                <TextInput style={styles.input} value={nome} onChangeText={(v) => setNome(v)}></TextInput>
                <Text>{"\n"}</Text>
                <Text>O quão quieto o interesse pode ser realizado (-50 - 50): </Text>
                <Slider style={{ width: "100%", height: 40 }} value={quietude} onValueChange={setQuietude} minimumValue={-50} maximumValue={50} step={0.1} />
                <Text>{quietude.toFixed(1)}</Text>
                <Text>O quão comunicativo você tem que ser (-50 - 50): </Text>
                <Slider style={{ width: "100%", height: 40 }} value={comLevels} onValueChange={setComLevels} minimumValue={-50} maximumValue={50} step={0.1} />
                <Text>{comLevels.toFixed(1)}</Text>
                <Button text="Criar Interesse" onClick={() => CreateInterest(nome, quietude, comLevels)} />
            </View>
        </SafeAreaView>
    );
}

async function CreateInterest(nome: string, quiet: number, loneliness: number) {
    await createInterest(nome, quiet, loneliness)
    router.push("/perfil/interesses");
}