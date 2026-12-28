import type { JournalDate } from "@shared/domain/stream.types";
import { JournalDateSchema } from "@shared/schemas/stream.schema";

export function getLocalJournalDate(date: Date = new Date()): JournalDate {
    const year = String(date.getFullYear()).padStart(4, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return JournalDateSchema.parse(`${year}-${month}-${day}`);
}