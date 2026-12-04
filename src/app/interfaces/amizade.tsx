import { Usuarios } from "./usuarios";

export interface Amizade {
  usuario1id: string; // quem enviou a solicitação
  usuario2id: string; // quem recebeu
  acceptance_level: number; // 0 = pendente, 1 = aceita
}

export type StatusAmizade = "amigo" | "recebida" | "enviada";

export interface AmizadeComUsuario {
  amizade: Amizade;
  usuario: Usuarios; // a outra pessoa
  status: StatusAmizade;
}
