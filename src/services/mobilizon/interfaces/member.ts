import { IActor } from "./actor.js";

export interface IMember {
  id: string;
  role: string;
  actor: IActor;
  parent: IActor;
  invitedBy: IActor;
}
