import { Colors } from "@/components/colors";
import { Sombras } from "@/components/shadows";
import { checkIfLogged } from "@/lib/session";
import { supabase } from "@/lib/supabaseClient";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, router } from "expo-router";
import { useEffect } from "react";

type IconeProps = { focused: boolean; size: number; color: string };

function icone(ativo: string, inativo: string) {
  return ({ focused, size, color }: IconeProps) => (
    <Ionicons name={(focused ? ativo : inativo) as any} size={size} color={color} />
  );
}

export default function TabsLayout() {
  useEffect(() => {
    let ativo = true;
    checkIfLogged().then((logado) => {
      if (ativo && !logado) router.replace("/auth/login");
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      if (!sessao) router.replace("/auth/login");
    });
    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.darkTeal,
        tabBarInactiveTintColor: Colors.cinza,
        tabBarLabelStyle: { fontFamily: "Quicksand_600SemiBold", fontSize: 11 },
        tabBarStyle: {
          backgroundColor: Colors.branco,
          borderTopWidth: 0,
          ...Sombras.media,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicial", tabBarIcon: icone("home", "home-outline") }} />
      <Tabs.Screen name="grupos" options={{ title: "Grupos", tabBarIcon: icone("people", "people-outline") }} />
      <Tabs.Screen name="eventos" options={{ title: "Eventos", tabBarIcon: icone("calendar", "calendar-outline") }} />
      <Tabs.Screen name="amizades" options={{ title: "Amizades", tabBarIcon: icone("heart", "heart-outline") }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: icone("person", "person-outline") }} />
    </Tabs>
  );
}
