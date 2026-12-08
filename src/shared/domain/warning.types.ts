export type WarningReason =
    | 'unexpected-subfolder'
    | 'schema-invalid'
    | 'orphan-file'
    | 'unreadable'
    | 'unreadable-atom'
    | 'missing-edge-target'
    | 'unexpected-file'
    | 'write-failed'
    | 'unexpected-domain-id';

export interface StructuralWarning {
    path: string;
    reason: WarningReason;
    message: string;
}
