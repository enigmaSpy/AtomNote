import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/ipc-contract'
import type { IpcApi } from '../shared/ipc-contract'

const api: IpcApi = {
  worldline: {
    assignDomain: (rootPath, domainName,color) => ipcRenderer.invoke(IPC_CHANNELS.WORDLINE_ASSIGNDOMAIN, rootPath, domainName,color),
  },
  electron:{
    read: (rootPath, atomName, filename) => ipcRenderer.invoke(IPC_CHANNELS.ELECTRON_READ,  rootPath, atomName, filename),
    save: (rootPath, atomName, filename, content, electronId) => ipcRenderer.invoke(IPC_CHANNELS.ELECTRON_SAVE,  rootPath, atomName, filename, content, electronId),
    create: (rootPath, atomName, electronName) => ipcRenderer.invoke(IPC_CHANNELS.ELECTRON_CREATE, rootPath, atomName, electronName),
    rename: (rootPath,atomName, electronId, newElectronName) => ipcRenderer.invoke(IPC_CHANNELS.ELECTRON_RENAME, rootPath, atomName, electronId, newElectronName),
    delete: (rootPath, atomName, electronId) => ipcRenderer.invoke(IPC_CHANNELS.ELECTRON_DELETE, rootPath, atomName, electronId),
    setTags: (rootPath, atomName, electronId, tagNames)=> ipcRenderer.invoke(IPC_CHANNELS.ELECTRON_SETTAGS, rootPath, atomName, electronId, tagNames),
  },
  atom:{
    create: (rootPath, name, domain, content)=>ipcRenderer.invoke(IPC_CHANNELS.ATOM_CREATE, rootPath, name, domain, content),
    delete: (rootPath, name, atomId)=>ipcRenderer.invoke(IPC_CHANNELS.ATOM_DELETE, rootPath, name, atomId),
    rename: (rootPath, oldAtomName, newAtomName)=>ipcRenderer.invoke(IPC_CHANNELS.ATOM_RENAME, rootPath, oldAtomName, newAtomName),
    update: (rootPath, atomName,atomId,patch)=>ipcRenderer.invoke(IPC_CHANNELS.ATOM_UPDATE, rootPath, atomName,atomId,patch)
  },
  study:{
    read:(rootPath, atomName, electronId)=>ipcRenderer.invoke(IPC_CHANNELS.STUDY_READ, rootPath, atomName, electronId),
    add:(rootPath, atomName, electronId, payload)=>ipcRenderer.invoke(IPC_CHANNELS.STUDY_ADD, rootPath, atomName, electronId, payload),
    delete:(rootPath, atomName, electronId, targetId, target)=>ipcRenderer.invoke(IPC_CHANNELS.STUDY_DELETE, rootPath, atomName, electronId, targetId, target),
    edit: (rootPath, atomName, electronId, targetId, payload)=>ipcRenderer.invoke(IPC_CHANNELS.STUDY_EDIT, rootPath, atomName, electronId, targetId, payload),
    completeStudySession: (rootPath, atomName, electronId, rawPayload)=>ipcRenderer.invoke(IPC_CHANNELS.STUDY_COMPLETE_SESSION, rootPath, atomName, electronId, rawPayload)
  },
  references:{
    addReference: (rootPath, source, target)=>ipcRenderer.invoke(IPC_CHANNELS.REFERENCES_ADD, rootPath, source, target),
    removeReference: (rootPath, source, target)=>ipcRenderer.invoke(IPC_CHANNELS.REFERENCES_REMOVE, rootPath, source, target),
  },
  helpers:{
    getPath: (rootPath, atomName)=>ipcRenderer.invoke(IPC_CHANNELS.HELPERS_GETPATH, rootPath, atomName),
    pickDirectory: ()=>ipcRenderer.invoke(IPC_CHANNELS.HELPERS_PICK_DIR),
  },
  registry:{
    unregisterWorldline: (id)=> ipcRenderer.invoke(IPC_CHANNELS.REGISTRY_UNREGISTER, id),
  },
  useCase:{
    listWorldlines: ()=>ipcRenderer.invoke(IPC_CHANNELS.UC_LIST_WORLDLINE),
    openWorldline: (id)=>ipcRenderer.invoke(IPC_CHANNELS.UC_OPEN_WORLDLINE, id),
    createAndRegisterWorldline: (dirName, name)=> ipcRenderer.invoke(IPC_CHANNELS.UC_CREATE_AND_REGISTER, dirName, name),
    importWorldlineUseCase: (rootPath)=> ipcRenderer.invoke(IPC_CHANNELS.UC_IMPORT_WORLDLINE, rootPath)
  },
  codeSources:{
    getCodeSourceRegistry:()=>ipcRenderer.invoke(IPC_CHANNELS.CODESOURCE_GET_REGISTRY),
    registerCodeSource:(id, label, rootPath)=>ipcRenderer.invoke(IPC_CHANNELS.CODESOURCE_REGISTER, id, label, rootPath),
    updateCodeSource:(id, patch)=>ipcRenderer.invoke(IPC_CHANNELS.CODESOURCE_UPDATE, id, patch),
    unregisterCodeSource:(id)=>ipcRenderer.invoke(IPC_CHANNELS.CODESOURCE_UNREGISTER, id),
  },
  codeRef:{
        resolveCodeRef:(ref)=>ipcRenderer.invoke(IPC_CHANNELS.CODEREF_RESOLVE, ref)
  },
  stream: {
    initialize: (rootPath) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_INITIALIZE, rootPath),
    open: () =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_OPEN),
    journal: {
        read: (date) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_JOURNAL_READ,date),
        save: (date, content) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_JOURNAL_SAVE,date,content)
    },
    notes: {
        create: (name) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_NOTE_CREATE,name),
        read: (filename) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_NOTE_READ,filename),
        save: (filename, content) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_NOTE_SAVE,filename,content),
        rename: (filename, newName) =>ipcRenderer.invoke(IPC_CHANNELS.STREAM_NOTE_RENAME,filename,newName),
        delete: (filename) => ipcRenderer.invoke(IPC_CHANNELS.STREAM_NOTE_DELETE,filename)
    }
}
}

try {
  contextBridge.exposeInMainWorld('api', api)
} catch (error) {
  console.error('preload: exposeInMainWorld nie powiodło się', error)
}