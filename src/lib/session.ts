import { supabase } from "./supabaseClient";


export async function getUserID(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) {
    console.log("Usuário não está autenticado.");
    return "";
  }
  return userId;
}

export async function checkIfLogged(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session != null;
}
