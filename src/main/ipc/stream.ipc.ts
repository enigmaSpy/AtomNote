import { initializeStream } from "@main/services/stream/initialize-stream";
import { readJournalEntry } from "@main/services/stream/journal/read-journal-entry";
import { saveJournalEntry } from "@main/services/stream/journal/save-journal-entry";
import { createQuickNote } from "@main/services/stream/notes/create-quick-note";
import { deleteQuickNote } from "@main/services/stream/notes/delete-quick-note";
import { readQuickNote } from "@main/services/stream/notes/read-quick-note";
import { renameQuickNote } from "@main/services/stream/notes/rename-quick-note";
import { saveQuickNote } from "@main/services/stream/notes/save-quick-note";
import { openStream } from "@main/services/stream/open-stream";
import { withStreamRoot } from "@main/services/stream/with-stream-root";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerStreamIpc(): void {
    ipcMain.handle(IPC_CHANNELS.STREAM_INITIALIZE,(_event, rootPath) => initializeStream(rootPath));
    ipcMain.handle(IPC_CHANNELS.STREAM_OPEN,() => openStream());

    ipcMain.handle(IPC_CHANNELS.STREAM_JOURNAL_READ,(_event, date) => withStreamRoot(rootPath => readJournalEntry(rootPath, date)));
    ipcMain.handle(IPC_CHANNELS.STREAM_JOURNAL_SAVE,(_event, date, content) => withStreamRoot(rootPath => saveJournalEntry(rootPath, date, content)));
    
    ipcMain.handle(IPC_CHANNELS.STREAM_NOTE_CREATE,(_event, name) => withStreamRoot(rootPath => createQuickNote(rootPath, name)));
    ipcMain.handle(IPC_CHANNELS.STREAM_NOTE_READ,(_event, filename) => withStreamRoot(rootPath => readQuickNote(rootPath, filename)));
    ipcMain.handle(IPC_CHANNELS.STREAM_NOTE_SAVE,(_event, filename, content) => withStreamRoot(rootPath => saveQuickNote(rootPath, filename, content)));
    ipcMain.handle(IPC_CHANNELS.STREAM_NOTE_RENAME,(_event, filename, newName) => withStreamRoot(rootPath => renameQuickNote(rootPath, filename, newName)));
    ipcMain.handle(IPC_CHANNELS.STREAM_NOTE_DELETE,(_event, filename) => withStreamRoot(rootPath => deleteQuickNote(rootPath, filename)));
}