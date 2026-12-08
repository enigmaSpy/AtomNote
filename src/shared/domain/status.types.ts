import type { WorldlineId } from "@shared/schemas/ids.schema";
import type { ErrorCode } from "./errors.types";
import type { DirectoryStatus } from "./worldlineRegistry.types";

export type Status<T = void> =
    | (0 extends 1 & T
        ? { status: 'ok'; data: T }
        : [T] extends [void]
            ? { status: 'ok' }
            : { status: 'ok'; data: T })
    | { status: 'error'; code: ErrorCode; details?: string };

export type InspectionStatus =
    | { status: 'available'; data: { id: WorldlineId; name: string; rootPath: string } }
    | { status: Exclude<DirectoryStatus, 'available'> };