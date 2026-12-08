import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";

export type NodeRef =
    | { type: 'atom'; id: AtomId }
    | { type: 'electron'; id: ElectronId };
