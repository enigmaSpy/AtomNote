import type { Status } from "@shared/domain/status.types";
import type { JournalDate } from "@shared/domain/stream.types";
import { JournalDateSchema } from "@shared/schemas/stream.schema";
import { isEnoent } from "@shared/utils/warning";
import { readdir } from "fs/promises";
import { basename, join } from "path";

export async function listJournalDates(rootPath: string): Promise<Status<JournalDate[]>>{
    const journalPath = join(rootPath, 'journal');
    try {
        const entries = await readdir(journalPath,{withFileTypes:true});

        const dirs = entries.filter(entry =>entry.isDirectory() && /^\d{4}$/.test(entry.name));
        const dates:JournalDate[]=[];
        for(const year of dirs){
            const yearPath  = join(journalPath, year.name);
            const files = await readdir(yearPath, {withFileTypes: true});
            for(const file of files){
                if(!file.isFile()) continue;
                if(!file.name.endsWith('.md')) continue;
                const date = basename(file.name, '.md');
                if(!date.startsWith(`${year.name}-`)) continue;
                const parsedDate = JournalDateSchema.safeParse(date);
                if(!parsedDate.success) continue;
                dates.push(parsedDate.data);
            }
        }
        dates.sort((a, b) => b.localeCompare(a));
        return{
            status: 'ok',
            data: dates
        }
    } catch (error) {
        return {
            status: 'error',
            code: isEnoent(error)
                ? 'ERR_PATH_NOT_FOUND'
                : 'ERR_READ_FAILED',
                details: String(error)
        };
    }
}