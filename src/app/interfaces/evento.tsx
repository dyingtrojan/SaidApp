import { Grupo } from "./grupo";

export interface Evento {
  id: number;
  descricao: string;
  grupoid?: number;
  grupo?: Grupo;
  localid?: number | null;
  datahora: string;
  usuariocriadorid?: string;
  local?: string;
}
