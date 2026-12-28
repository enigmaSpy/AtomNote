import type { Status } from "@shared/domain/status.types";
import type { JournalDate } from "@shared/domain/stream.types";
import { JournalDateSchema } from "@shared/schemas/stream.schema";
import { getLocalJournalDate } from "@shared/utils/getLocalJournalDate";
import { isEnoent } from "@shared/utils/warning";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function readJournalEntry(rootPath: string, date: JournalDate): Promise<Status<string>> {
    const parsedDate = JournalDateSchema.safeParse(date);

    if (!parsedDate.success) return {
        status: 'error',
        code: 'ERR_INVALID_INPUT'
    };

    const year = parsedDate.data.slice(0, 4);

    const journalPath = join(rootPath,'journal',year,`${parsedDate.data}.md`);
    try {
        const content = await readFile(journalPath, 'utf8');
        return {
            status: 'ok',
            data: content
        };
    } catch (error) {
        if (isEnoent(error)) {
            if (parsedDate.data === getLocalJournalDate()) {
                return {
                    status: 'ok',
                    data: ''
                };
            }
            return {
                status: 'error',
                code: 'ERR_JOURNAL_ENTRY_NOT_FOUND',
                details: journalPath
            };
        }
        return {
            status: 'error',
            code: 'ERR_READ_FAILED',
            details: String(error)
        };
    }
}