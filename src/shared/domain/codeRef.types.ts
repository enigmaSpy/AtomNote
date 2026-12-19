export type CodeRefSyncState = 'matched'|'drifted'|'unpinned';

export interface ResolvedCodeRef{
    code: string;
    start: number;
    end: number;
    totalLines: number;
    truncated: boolean;
    currentHash: string;
    syncState: CodeRefSyncState;
    language: string;
}

