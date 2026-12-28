import z from "zod";

export const JournalDateSchema = z.iso.date().brand<'JournalDate'>();
export type JournalDate = z.infer<typeof JournalDateSchema>;