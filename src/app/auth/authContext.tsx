import { RegisterUser, usernameEmUso } from "@/lib/databaseHandler";
import { checkIfLogged, getUserID } from "@/lib/session";
import { supabase } from "@/lib/supabaseClient";

export { checkIfLogged, getUserID };

export async function signUpNewUser(
  nome: string,
  email: string,
  password: string,
  username: string,
  dataNasc: Date,
) {
  
  if (await usernameEmUso(username)) {
    return { success: false as const, error: { message: "Esse nome de usuário já está em uso." } };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nome, username } },
  });
  if (error) {
    console.log("Erro ao criar a conta:", error.message);
    return { success: false as const, error };
  }
  if (!data.user || !data.session) {
    return {
      success: false as const,
      error: { message: "Enviamos um e-mail de confirmação. Confirme e depois faça login." },
    };
  }

  const perfil = await RegisterUser(data.user.id, nome, username, dataNasc);
  if (!perfil.success) {
    await supabase.auth.signOut();
    return { success: false as const, error: { message: "Não foi possível criar o perfil. Tente novamente." } };
  }
  return { success: true as const, data };
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.log("Erro no login:", error.message);
    return { success: false as const, error };
  }

  const { data: usuarioData } = await supabase
    .from("usuarios")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!usuarioData) {
    await supabase.auth.signOut();
    return { success: false as const, error: { message: "Conta removida ou banida." } };
  }
  return { success: true as const };
}

export async function logOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.log("Erro ao sair:", error.message);
    return { success: false as const, error };
  }
  return { success: true as const };
}
