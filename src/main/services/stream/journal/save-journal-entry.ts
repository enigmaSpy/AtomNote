import { writeContentFile } from "@main/utils/file";
import type { Status } from "@shared/domain/status.types";
import type { JournalDate } from "@shared/domain/stream.types";
import { JournalDateSchema } from "@shared/schemas/stream.schema";
import { getLocalJournalDate } from "@shared/utils/getLocalJournalDate";
import { join } from "node:path";

export async function saveJournalEntry(rootPath: string, date: JournalDate, content: string): Promise<Status>{
    const parseDate = JournalDateSchema.safeParse(date);
    if(!parseDate.success) return{
        status: 'error',
        code: 'ERR_INVALID_INPUT'
    }
    const parsedDate = parseDate.data;
    if(parsedDate !== getLocalJournalDate())return{
        status: 'error',
        code:'ERR_JOURNAL_ENTRY_LOCKED'
    }
    const year = parsedDate.slice(0, 4);
    return writeContentFile(content, rootPath, 'journal', year, `${parsedDate}.md`);
    
}