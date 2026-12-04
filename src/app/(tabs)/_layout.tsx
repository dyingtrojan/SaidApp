import { Colors } from "@/components/colors";
import { checkIfLogged } from "@/lib/session";
import { supabase } from "@/lib/supabaseClient";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, router } from "expo-router";
import { useEffect } from "react";

type IconeProps = { focused: boolean; size: number };

function icone(ativo: string, inativo: string) {
  return ({ focused, size }: IconeProps) => (
    <Ionicons
      name={(focused ? ativo : inativo) as any}
      size={size}
      color={Colors.darkTeal}
    />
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
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicial", animation: "shift", tabBarIcon: icone("home", "home-outline") }} />
      <Tabs.Screen name="grupos" options={{ title: "Grupos", animation: "shift", tabBarIcon: icone("people", "people-outline") }} />
      <Tabs.Screen name="eventos" options={{ title: "Eventos", animation: "shift", tabBarIcon: icone("calendar", "calendar-outline") }} />
      <Tabs.Screen name="amizades" options={{ title: "Amizades", animation: "shift", tabBarIcon: icone("heart", "heart-outline") }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", animation: "shift", tabBarIcon: icone("person", "person-outline") }} />
    </Tabs>
  );
}
