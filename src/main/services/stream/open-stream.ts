import { normalizeRootPathDir } from "@main/utils/appPaths";
import type { Status } from "@shared/domain/status.types";
import type { StreamData } from "@shared/domain/stream.types";
import { getAppSettings } from "../settings/get-app-settings";
import { listJournalDates } from "./journal/list-journal-dates";
import { listQuickNotes } from "./notes/list-quick-notes";

export async function openStream(): Promise<Status<StreamData>> {
    const settingsResult = await getAppSettings();
    if (settingsResult.status === 'error') return settingsResult;

    const { streamRootPath } = settingsResult.data;

    if (!streamRootPath) return {
        status: 'error',
        code: 'ERR_STREAM_NOT_CONFIGURED'
    };

    const pathResult = await normalizeRootPathDir(streamRootPath);
    if (pathResult.status === 'error') return pathResult;
    const rootPath = pathResult.data;

    const [notesResult, journalResult] = await Promise.all([
        listQuickNotes(rootPath),
        listJournalDates(rootPath)
    ]);
    if (notesResult.status === 'error') return notesResult;
    if (journalResult.status === 'error') return journalResult;
    return {
        status: 'ok',
        data: {
            rootPath,
            notes: notesResult.data,
            journalDates: journalResult.data
        }
    };
}