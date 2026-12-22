import type { ReferenceObject } from "@shared/schemas/edges.schema";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";

export type NodeRef =
    | { type: 'atom'; id: AtomId }
    | { type: 'electron'; id: ElectronId };

export type LinksSyncResult =
    |{
        changed: false;
    }
    |{
        changed: true;
        links: ReferenceObject | null;
    }