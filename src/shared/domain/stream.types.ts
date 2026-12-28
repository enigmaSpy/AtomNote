export interface QuickNote {
    filename: string;
    updatedAt: string;
}

export type JournalDate = string;

export interface StreamData {
    rootPath: string;
    notes: QuickNote[];
    journalDates: JournalDate[];
}

export type StreamPointer =
    |{
        type: 'journal';
        date: JournalDate;
    }|{
        type: 'note';
        filename: string;
    }| null;