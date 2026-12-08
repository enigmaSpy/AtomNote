import type { ErrorCode } from "./errors.types";

export type Status<T = void> =
    | (0 extends 1 & T
        ? { status: 'ok'; data: T }
        : [T] extends [void]
            ? { status: 'ok' }
            : { status: 'ok'; data: T })
    | { status: 'error'; code: ErrorCode; details?: string };
