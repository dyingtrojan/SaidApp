import { Grupo } from "@/app/interfaces/grupo";
import { Interesse } from "@/app/interfaces/interesse";
import { Evento } from "@/app/interfaces/evento";
import { Local } from "@/app/interfaces/local";
import { Usuarios } from "@/app/interfaces/usuarios";
import { Amizade, AmizadeComUsuario } from "@/app/interfaces/amizade";
import { decode } from "base64-arraybuffer";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";
import { paraDataISO } from "./datas";
import { getUserID } from "./session";
import { supabase } from "./supabaseClient";

// ---------- helpers ----------

function falha(contexto: string, error: any) {
  console.log(`${contexto}:`, error?.message ?? error);
  return { success: false as const, error, data: undefined };
}

function ok<T>(data: T) {
  return { success: true as const, error: undefined, data };
}


function escaparLike(valor: string) {
  return valor.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export function normalizarUsername(username: string) {
  return username.trim().replaceAll("@", "").replaceAll(" ", "_");
}

export function getAvatarUrl(path?: string | null): string | null {
  if (!path) return null;
  return supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
}

// ---------- usuários ----------

export async function getUserByHandle(handle: string) {
  const USER_ID = await getUserID();
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .ilike("username", `%${escaparLike(handle)}%`)
    .neq("id", USER_ID)
    .limit(20);
  if (error) return falha("Erro ao buscar usuário pelo nome de usuário", error);
  return ok((data ?? []) as Usuarios[]);
}

export async function RegisterUser(
  id: string,
  nome: string,
  username: string,
  dataNasc: Date,
) {
  const { data, error } = await supabase
    .from("usuarios")
    .insert({
      id,
      nome: nome.trim(),
      username: normalizarUsername(username),
      datanascimento: paraDataISO(dataNasc),
    })
    .select()
    .single();
  if (error) return falha("Erro ao cadastrar usuário", error);
  return ok(data as Usuarios);
}

export async function usernameEmUso(username: string) {
  const { data } = await supabase
    .from("usuarios")
    .select("id")
    .eq("username", normalizarUsername(username))
    .maybeSingle();
  return !!data;
}

export async function EditUser(
  id: string,
  campos: {
    nome: string;
    username: string;
    fotoperfil?: string | null; 
    dataNasc?: Date | null; 
  },
) {
  const payload: Record<string, any> = {
    nome: campos.nome.trim(),
    username: normalizarUsername(campos.username),
  };
  if (campos.fotoperfil) payload.fotoperfil = campos.fotoperfil;
  if (campos.dataNasc) payload.datanascimento = paraDataISO(campos.dataNasc);

  const { data, error } = await supabase
    .from("usuarios")
    .update(payload)
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) return falha("Erro ao editar usuário", error);
  if (!data) return falha("Nenhuma linha atualizada", { message: "Sem permissão ou usuário inexistente." });
  return ok(data as Usuarios);
}

export async function getAllUsers() {
  const { data, error } = await supabase.from("usuarios").select("*").order("nome");
  if (error) return falha("Erro ao listar usuários", error);
  return ok((data ?? []) as Usuarios[]);
}

export async function getUserLoggedInInfo() {
  const USER_ID = await getUserID();
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .eq("id", USER_ID)
    .single();
  if (error) return falha("Erro ao buscar usuário logado", error);
  return ok(data as Usuarios);
}

export async function getUserById(userId: string) {
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) return falha("Erro ao buscar usuário", error);
  return ok(data as Usuarios);
}

export async function getUsersByIds(ids: string[]) {
  if (ids.length === 0) return ok([] as Usuarios[]);
  const { data, error } = await supabase.from("usuarios").select("*").in("id", ids);
  if (error) return falha("Erro ao buscar usuários", error);
  return ok((data ?? []) as Usuarios[]);
}

// ---------- grupos ----------

export async function getGroup(grupoId: number) {
  const { data, error } = await supabase
    .from("grupos")
    .select("*")
    .eq("id", grupoId)
    .single();
  if (error) return falha("Erro ao buscar grupo", error);
  return ok(data as Grupo);
}

export async function getGroupsByIds(ids: number[]) {
  if (ids.length === 0) return [] as Grupo[];
  const { data, error } = await supabase
    .from("grupos")
    .select("*")
    .in("id", ids)
    .order("nome");
  if (error) {
    falha("Erro ao buscar grupos", error);
    return [] as Grupo[];
  }
  return (data ?? []) as Grupo[];
}

export async function criarGrupo(nome: string, descricao: string) {
  const USER_ID = await getUserID();
  const { data, error } = await supabase
    .from("grupos")
    .insert({ nome: nome.trim(), descricao: descricao.trim(), usuariocriadorid: USER_ID })
    .select()
    .single();
  if (error) return falha("Erro ao criar grupo", error);

  const membro = await addUserToGroup(data.id, USER_ID);
  if (!membro.success) {
    
    await supabase.from("grupos").delete().eq("id", data.id);
    return falha("Erro ao adicionar criador ao grupo", membro.error);
  }
  return ok(data as Grupo);
}

export async function editarGrupo(ID: number, newName: string, newDescription: string) {
  const { error } = await supabase
    .from("grupos")
    .update({ nome: newName.trim(), descricao: newDescription.trim() })
    .eq("id", ID);
  if (error) return falha("Erro ao editar grupo", error);
  return ok(null);
}

export async function deleteGroup(groupId: number) {
  const passos = [
    supabase.from("eventos").delete().eq("grupoid", groupId),
    supabase.from("fkgrupousuario").delete().eq("grupoid", groupId),
    supabase.from("fkgrupointeresses").delete().eq("grupoid", groupId),
  ];
  for (const passo of passos) {
    const { error } = await passo;
    if (error) return falha("Erro ao limpar dados do grupo", error);
  }
  const { error } = await supabase.from("grupos").delete().eq("id", groupId);
  if (error) return falha("Erro ao deletar grupo", error);
  return ok(null);
}

export async function addUserToGroup(grupoId: number, userID: string) {
  const { data, error } = await supabase
    .from("fkgrupousuario")
    .insert({ grupoid: grupoId, usuarioid: userID })
    .select()
    .single();
  if (error) return falha("Erro ao entrar no grupo", error);
  return ok(data);
}

export async function removeMemberFromGroup(groupId: number, userId: string) {
  const { error } = await supabase
    .from("fkgrupousuario")
    .delete()
    .eq("grupoid", groupId)
    .eq("usuarioid", userId);
  if (error) return falha("Erro ao sair do grupo", error);
  return ok(null);
}

export async function getGroupMembers(groupId: number) {
  const { data, error } = await supabase
    .from("fkgrupousuario")
    .select("usuarioid")
    .eq("grupoid", groupId);
  if (error) return falha("Erro ao buscar membros", error);
  return ok((data ?? []) as { usuarioid: string }[]);
}

export async function getGroupsLocalUserIsMemberInfo(): Promise<Grupo[]> {
  const USER_ID = await getUserID();
  if (!USER_ID) return [];
  const { data, error } = await supabase
    .from("fkgrupousuario")
    .select("grupoid")
    .eq("usuarioid", USER_ID);
  if (error) {
    falha("Erro ao buscar vínculos de grupo", error);
    return [];
  }
  return getGroupsByIds((data ?? []).map((v: any) => v.grupoid));
}

export async function getAllGroups() {
  const { data, error } = await supabase.from("grupos").select("*").order("nome");
  if (error) return falha("Erro ao listar grupos", error);
  return ok((data ?? []) as Grupo[]);
}

export async function getRecommendedGroups(): Promise<Grupo[]> {
  const USER_ID = await getUserID();
  if (!USER_ID) return [];

  const interesseIds = await getUserInterestIds(USER_ID);
  if (interesseIds.length === 0) return [];

  const [vinculos, participando] = await Promise.all([
    supabase.from("fkgrupointeresses").select("grupoid, interesseid").in("interesseid", interesseIds),
    supabase.from("fkgrupousuario").select("grupoid").eq("usuarioid", USER_ID),
  ]);
  if (vinculos.error) {
    falha("Erro ao buscar grupos por interesse", vinculos.error);
    return [];
  }

  const jaParticipa = new Set<number>((participando.data ?? []).map((g: any) => g.grupoid));
  const emComum = new Map<number, number>();
  for (const v of vinculos.data ?? []) {
    if (jaParticipa.has(v.grupoid)) continue;
    emComum.set(v.grupoid, (emComum.get(v.grupoid) ?? 0) + 1);
  }

  const grupos = await getGroupsByIds([...emComum.keys()]);
  
  return grupos.sort((a, b) => (emComum.get(b.id) ?? 0) - (emComum.get(a.id) ?? 0));
}

// ---------- moderadores + admin ----------

export async function isModerador(userId: string) {
  const { data } = await supabase.from("moderadores").select("id").eq("id", userId).maybeSingle();
  return !!data;
}

export async function isAdministrador(userId: string) {
  const { data } = await supabase.from("administradores").select("id").eq("id", userId).maybeSingle();
  return !!data;
}

export async function podeModerar(userId: string) {
  if (!userId) return false;
  const [mod, adm] = await Promise.all([isModerador(userId), isAdministrador(userId)]);
  return mod || adm;
}

export async function banirUsuario(userId: string) {
  const passos = [
    supabase.from("fkgrupousuario").delete().eq("usuarioid", userId),
    supabase.from("fkusuariosinteresses").delete().eq("usuarioid", userId),
    supabase.from("amizades").delete().or(`usuario1id.eq.${userId},usuario2id.eq.${userId}`),
  ];
  for (const passo of passos) {
    const { error } = await passo;
    if (error) return falha("Erro ao limpar relações do usuário", error);
  }
  const { error } = await supabase.from("usuarios").delete().eq("id", userId);
  if (error) return falha("Erro ao banir usuário", error);
  return ok(null);
}

// ---------- eventos ----------

export async function createEvent(
  descricao: string,
  grupoId: number,
  usuariocriadorid: string,
  dataHora: string,
  localid: number | null,
) {
  const { data, error } = await supabase
    .from("eventos")
    .insert({
      descricao: descricao.trim(),
      usuariocriadorid,
      grupoid: grupoId,
      datahora: dataHora,
      localid,
    })
    .select()
    .single();
  if (error) return falha("Erro ao criar evento", error);
  return ok(data as Evento);
}

export async function getEventsOfGroup(grupoId: number) {
  const { data, error } = await supabase
    .from("eventos")
    .select("*")
    .eq("grupoid", grupoId)
    .order("datahora");
  if (error) return falha("Erro ao buscar eventos do grupo", error);
  return ok((data ?? []) as Evento[]);
}

export async function getUpcomingEventsOfUser(): Promise<Evento[]> {
  const grupos = await getGroupsLocalUserIsMemberInfo();
  if (grupos.length === 0) return [];

  const { data, error } = await supabase
    .from("eventos")
    .select("*")
    .in("grupoid", grupos.map((g) => g.id))
    .gte("datahora", new Date().toISOString())
    .order("datahora", { ascending: true });
  if (error) {
    falha("Erro ao buscar eventos", error);
    return [];
  }

  const eventos = (data ?? []) as Evento[];
  const localIds = [...new Set(eventos.map((e) => e.localid).filter((v): v is number => !!v))];
  const locais = await getLocaisByIds(localIds);
  const nomeDoLocal = new Map(locais.map((l) => [l.localid, l.nome]));
  const grupoPorId = new Map(grupos.map((g) => [g.id, g]));

  return eventos.map((e) => ({
    ...e,
    grupo: e.grupoid ? grupoPorId.get(e.grupoid) : undefined,
    local: e.localid ? nomeDoLocal.get(e.localid) : undefined,
  }));
}

export async function deleteEvent(eventoId: number) {
  const { error } = await supabase.from("eventos").delete().eq("id", eventoId);
  if (error) return falha("Erro ao deletar evento", error);
  return ok(null);
}

export async function getEvento(eventoId: number) {
  const { data, error } = await supabase
    .from("eventos")
    .select("*")
    .eq("id", eventoId)
    .single();
  if (error) return falha("Erro ao buscar evento", error);
  return ok(data as Evento);
}

export async function editEvent(
  eventoID: number,
  campos: { descricao: string; grupoid: number; datahora: string },
) {
  const { error } = await supabase
    .from("eventos")
    .update({
      descricao: campos.descricao.trim(),
      grupoid: campos.grupoid,
      datahora: campos.datahora,
    })
    .eq("id", eventoID);
  if (error) return falha("Erro ao editar evento", error);
  return ok(null);
}

// ---------- interesses ----------

export async function getInteresse(interestId: number) {
  const { data, error } = await supabase
    .from("interesses")
    .select("*")
    .eq("id", interestId)
    .single();
  if (error) return falha("Erro ao buscar interesse", error);
  return ok(data as Interesse);
}

export async function getInterestsByIds(ids: number[]): Promise<Interesse[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("interesses")
    .select("*")
    .in("id", ids)
    .order("nome");
  if (error) {
    falha("Erro ao buscar interesses", error);
    return [];
  }
  return (data ?? []) as Interesse[];
}

export async function getUserInterestIds(userId: string): Promise<number[]> {
  const { data, error } = await supabase
    .from("fkusuariosinteresses")
    .select("interesseid")
    .eq("usuarioid", userId);
  if (error) {
    falha("Erro ao buscar interesses do usuário", error);
    return [];
  }
  return (data ?? []).map((v: any) => v.interesseid);
}

export async function getInterestsOfUser(userId: string): Promise<Interesse[]> {
  return getInterestsByIds(await getUserInterestIds(userId));
}

export async function addInterestOfUser(interesseid: number) {
  const USER_ID = await getUserID();
  const { error } = await supabase
    .from("fkusuariosinteresses")
    .insert({ usuarioid: USER_ID, interesseid });
  
  if (error && error.code !== "23505") return falha("Erro ao adicionar interesse", error);
  return ok(null);
}

export async function deleteInterestOfUser(interesseid: number) {
  const USER_ID = await getUserID();
  const { error } = await supabase
    .from("fkusuariosinteresses")
    .delete()
    .eq("interesseid", interesseid)
    .eq("usuarioid", USER_ID);
  if (error) return falha("Erro ao remover interesse", error);
  return ok(null);
}

export async function getAllInterests() {
  const { data, error } = await supabase.from("interesses").select("*").order("nome");
  if (error) return falha("Erro ao listar interesses", error);
  return ok((data ?? []) as Interesse[]);
}

export async function getInterestsWithName(name: string) {
  const { data, error } = await supabase
    .from("interesses")
    .select("*")
    .ilike("nome", `%${escaparLike(name)}%`)
    .order("nome")
    .limit(30);
  if (error) return falha("Erro ao buscar interesses por nome", error);
  return ok((data ?? []) as Interesse[]);
}

export async function createInterest(nome: string, quiet: number, loneliness: number) {
  const nomeLimpo = nome.trim();
  const { data: existente } = await supabase
    .from("interesses")
    .select("id")
    .ilike("nome", escaparLike(nomeLimpo))
    .maybeSingle();
  if (existente) return falha("Interesse duplicado", { message: "Esse interesse já existe." });

  const { data, error } = await supabase
    .from("interesses")
    .insert({ nome: nomeLimpo, pos_x: quiet, pos_y: loneliness })
    .select()
    .single();
  if (error) return falha("Erro ao criar interesse", error);
  return ok(data as Interesse);
}

export async function getGroupInterests(groupId: number) {
  const { data, error } = await supabase
    .from("fkgrupointeresses")
    .select("*")
    .eq("grupoid", groupId);
  if (error) return falha("Erro ao buscar interesses do grupo", error);
  return ok((data ?? []) as { grupoid: number; interesseid: number }[]);
}

export async function getGroupInterestsInfo(groupId: number): Promise<Interesse[]> {
  const res = await getGroupInterests(groupId);
  if (!res.success) return [];
  return getInterestsByIds(res.data.map((v) => v.interesseid));
}

export async function addInterestsToGroup(groupId: number, interests: number[]) {
  const del = await supabase.from("fkgrupointeresses").delete().eq("grupoid", groupId);
  if (del.error) return falha("Erro ao limpar interesses do grupo", del.error);
  if (interests.length === 0) return ok(null);

  const { error } = await supabase
    .from("fkgrupointeresses")
    .insert(interests.map((interesseid) => ({ grupoid: groupId, interesseid })));
  if (error) return falha("Erro ao salvar interesses do grupo", error);
  return ok(null);
}

// ---------- amizades ----------

export async function addFriendship(anotherUser: string) {
  const USER_ID = await getUserID();
  if (!USER_ID || USER_ID === anotherUser) {
    return falha("Amizade inválida", { message: "Não é possível adicionar a si mesmo." });
  }
  const existentes = await getUserFriendship(USER_ID);
  if (existentes.some((a) => a.usuario1id === anotherUser || a.usuario2id === anotherUser)) {
    return falha("Amizade já existe", { message: "Já existe uma amizade ou solicitação com essa pessoa." });
  }
  const { error } = await supabase.from("amizades").insert({
    usuario1id: USER_ID,
    usuario2id: anotherUser,
    acceptance_level: 0,
  });
  if (error) return falha("Erro ao pedir amizade", error);
  return ok(null);
}

export async function getUserFriendship(userID: string): Promise<Amizade[]> {
  const { data, error } = await supabase
    .from("amizades")
    .select("*")
    .or(`usuario1id.eq.${userID},usuario2id.eq.${userID}`);
  if (error) {
    falha("Erro ao buscar amizades", error);
    return [];
  }
  return (data ?? []) as Amizade[];
}

export async function getAmizadesComUsuarios(): Promise<AmizadeComUsuario[]> {
  const USER_ID = await getUserID();
  if (!USER_ID) return [];
  const amizades = await getUserFriendship(USER_ID);
  const outrosIds = amizades.map((a) => (a.usuario1id === USER_ID ? a.usuario2id : a.usuario1id));
  const res = await getUsersByIds(outrosIds);
  const porId = new Map((res.data ?? []).map((u) => [u.id, u]));

  const itens: AmizadeComUsuario[] = [];
  for (const amizade of amizades) {
    const euEnviei = amizade.usuario1id === USER_ID;
    const usuario = porId.get(euEnviei ? amizade.usuario2id : amizade.usuario1id);
    if (!usuario) continue; // conta removida/banida
    const status =
      amizade.acceptance_level === 1 ? "amigo" : euEnviei ? "enviada" : "recebida";
    itens.push({ amizade, usuario, status });
  }
  return itens;
}

export async function acceptFriendship(user1Id: string, user2Id: string) {
  const { error } = await supabase
    .from("amizades")
    .update({ acceptance_level: 1 })
    .eq("usuario1id", user1Id)
    .eq("usuario2id", user2Id);
  if (error) return falha("Erro ao aceitar amizade", error);
  return ok(null);
}

export async function removeFriendship(user1Id: string, user2Id: string) {
  const { error } = await supabase
    .from("amizades")
    .delete()
    .eq("usuario1id", user1Id)
    .eq("usuario2id", user2Id);
  if (error) return falha("Erro ao remover amizade", error);
  return ok(null);
}

// ---------- locais ----------

export async function getLocal(localId: number) {
  const { data, error } = await supabase
    .from("locais")
    .select("*")
    .eq("localid", localId)
    .single();
  if (error) return falha("Erro ao buscar local", error);
  return ok(data as Local);
}

export async function getLocaisByIds(ids: number[]): Promise<Local[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase.from("locais").select("*").in("localid", ids);
  if (error) {
    falha("Erro ao buscar locais", error);
    return [];
  }
  return (data ?? []) as Local[];
}

export async function criarLocal(nome: string, descricao: string, lat?: number, long?: number) {
  const { data, error } = await supabase
    .from("locais")
    .insert({ nome: nome.trim(), descricao: descricao.trim(), lat, long })
    .select()
    .single();
  if (error) return falha("Erro ao criar local", error);
  return ok(data as Local);
}

export async function getLocais() {
  const { data, error } = await supabase.from("locais").select("*").order("nome");
  if (error) return falha("Erro ao listar locais", error);
  return ok((data ?? []) as Local[]);
}

export async function deleteLocal(localId: number) {
  const { error } = await supabase.from("locais").delete().eq("localid", localId);
  if (error) return falha("Erro ao deletar local", error);
  return ok(null);
}

// ---------- miscelânea ----------

export async function uploadProfilePicture(userID: string, localUri: string) {
  const fileName = `${userID}-${Date.now()}.jpg`;
  const contentType = "image/jpeg";

  let fileData: ArrayBuffer | Blob;
  if (Platform.OS === "web") {
    const response = await fetch(localUri);
    fileData = await response.blob();
  } else {
    const base64 = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    fileData = decode(base64);
  }

  const { error } = await supabase.storage
    .from("avatars")
    .upload(fileName, fileData, { contentType, upsert: true });
  if (error) {
    console.log("Erro no upload:", error.message);
    return null;
  }
  return fileName;
}
