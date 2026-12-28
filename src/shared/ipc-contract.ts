import type { AtomCreatePayload, AtomMutationOutput,  } from "./domain/atom.types";
import type { ResolvedCodeRef } from "./domain/codeRef.types";
import type { LinksSyncResult, NodeRef } from "./domain/edges.types";
import type { DeleteElectronResult, UpdateElectronTagsReturn } from "./domain/electron.types";
import type { Status } from "./domain/status.types";
import type { JournalDate, QuickNote, StreamData } from "./domain/stream.types";
import type { CompleteStudySessionOutput, StudyItemEntry, StudyItemEntryEdit, StudyItemsPacket, StudyType } from "./domain/study.types";
import type { CreateWorldlineRes, Domain, DomainsDict, ParsedWorldline } from "./domain/worldline.types";
import type { RegistryEntryView } from "./domain/worldlineRegistry.types";
import type { AtomMetaPatch } from "./schemas/atom.schema";
import type { CodeRef, CodeSource, CodeSourcePatch, CodeSourceRegistry } from "./schemas/codeSources.schema";
import type { AtomReferencesDisk, ReferenceObject } from "./schemas/edges.schema";
import type { ElectronsMetaDisc } from "./schemas/electron.schema";
import type { Flashcard } from "./schemas/flashcard.schema";
import type { AtomId, CodeSourceId, ElectronId, FlashcardId, QuizQuestionId, WorldlineId } from "./schemas/ids.schema";
import type { QuizQuestion } from "./schemas/quiz.schema";


export interface IpcApi{
    worldline:{
        assignDomain(rootPath: string, domainName: string, color: string):Promise<Status<DomainsDict>>
    },
    atom:{
        create(rootPath: string,name: string, domain: Domain, content: AtomCreatePayload):Promise<Status<AtomMutationOutput>>;
        delete(rootPath: string, name: string, atomId: AtomId):Promise<Status<AtomReferencesDisk | undefined>>;
        rename(rootPath: string, oldAtomName: string, newAtomName: string):Promise<Status>;
        update(rootPath: string,atomName: string,atomId: AtomId,patch: AtomMetaPatch): Promise<Status<AtomMutationOutput>>
    },
    electron:{
        read(rootPath: string, atomName: string, filename:string):Promise<string>,
        save(rootPath: string, atomName: string, filename:string, content: string,electronId:ElectronId): Promise<Status<LinksSyncResult>>,
        create(rootPath: string, atomName: string, electronName: string):Promise<Status<ElectronsMetaDisc>>,
        rename(rootPath: string,atomName: string,electronId: ElectronId,newElectronName: string):Promise<Status<string>>,
        delete(rootPath: string, atomName:string, electronId:ElectronId):Promise<Status<DeleteElectronResult>>,
        setTags(rootPath: string, atomName:string, electronId: ElectronId, tagNames: string[]):Promise<Status<UpdateElectronTagsReturn>>,
    },
    study:{
        read(rootPath:string, atomName:string, electronId:ElectronId): Promise<Status<StudyItemsPacket>>;
        add(rootPath:string, atomName:string,electronId: ElectronId,payload: StudyItemEntry):Promise<Status<Flashcard|QuizQuestion>>;
        delete(rootPath: string, atomName: string, electronId:ElectronId, targetId: FlashcardId | QuizQuestionId, target: StudyType):Promise<Status>;
        edit(rootPath:string, atomName:string, electronId: ElectronId, targetId:FlashcardId | QuizQuestionId, payload: StudyItemEntryEdit):Promise<Status>;
        completeStudySession(rootPath: string, atomName: string, electronId:ElectronId, rawPayload:unknown):Promise<Status<CompleteStudySessionOutput>>
    },
    references:{
        addReference(rootPath:string, source: NodeRef, target: NodeRef):Promise<Status<ReferenceObject>>;
        removeReference(rootPath:string, source: NodeRef, target: NodeRef):Promise<Status<ReferenceObject|null>>;
    }
    helpers:{
        getPath(rootPath:string,atomName:string):Promise<string>;
        pickDirectory():Promise<string|null>;
    }
    registry:{
        unregisterWorldline(id: WorldlineId):Promise<Status>
    }
    codeSources:{
        getCodeSourceRegistry():Promise<Status<CodeSourceRegistry>>,
        registerCodeSource(id:CodeSourceId, label:string, rootPath:string):Promise<Status<CodeSource>>,
        updateCodeSource(id:CodeSourceId, patch:CodeSourcePatch):Promise<Status<CodeSource>>,
        unregisterCodeSource(id:CodeSourceId):Promise<Status>,
    }
    codeRef:{
        resolveCodeRef(ref:CodeRef):Promise<Status<ResolvedCodeRef>>
    }
    useCase:{
        listWorldlines():Promise<Status<RegistryEntryView[]>>;
        createAndRegisterWorldline(dirName: string, name: string):Promise<Status<CreateWorldlineRes>>;
        importWorldlineUseCase(rootPath: string): Promise<Status<CreateWorldlineRes>>,
        openWorldline(id: WorldlineId):Promise<Status<ParsedWorldline>>
    },
    stream:{
        initialize(rootPath: string): Promise<Status<string>>;
        open(): Promise<Status<StreamData>>;
        journal: {
            read(date: JournalDate): Promise<Status<string>>;
            save(date: JournalDate, content: string): Promise<Status>;
        };
        notes: {
            create( name: string): Promise<Status<QuickNote>>;
            read(filename: string): Promise<Status<string>>;
            save(filename: string, content: string): Promise<Status<QuickNote>>;
            rename(filename: string, newName: string): Promise<Status<string>>;
            delete(filename: string): Promise<Status>;
        };
    }
}

export const IPC_CHANNELS = {
    WORDLINE_ASSIGNDOMAIN: 'worldline:assignDomain',

    ATOM_CREATE: 'atom:create',
    ATOM_DELETE: 'atom:delete',
    ATOM_RENAME: 'atom:rename',
    ATOM_UPDATE: 'atom:update',

    ELECTRON_READ: 'electron:read',
    ELECTRON_SAVE: 'electron:save',
    ELECTRON_CREATE: 'electron:create',
    ELECTRON_RENAME: 'electron:rename',
    ELECTRON_DELETE: 'electron:delete',
    ELECTRON_SETTAGS: 'electron:setTags',

    STUDY_READ:'study:read',
    STUDY_ADD: 'study:add',
    STUDY_DELETE: 'study:delete',
    STUDY_EDIT: 'study:edit',
    STUDY_COMPLETE_SESSION: 'completeStudySession',

    REFERENCES_ADD: 'references:study',
    REFERENCES_REMOVE: 'references:remove',

    HELPERS_GETPATH: 'helpers:getPath',
    HELPERS_PICK_DIR: 'helpers:pickDirectory',

    REGISTRY_UNREGISTER: 'registry:unregisterWorldline',

    UC_LIST_WORLDLINE: 'useCase:listWorldlines',
    UC_CREATE_AND_REGISTER: 'useCase:createAndRegisterWorldline',
    UC_IMPORT_WORLDLINE: 'useCase:importWorldlineUseCase',
    UC_OPEN_WORLDLINE: 'useCase:openWorldline',

    CODESOURCE_GET_REGISTRY: 'codeSources:getCodeSourceRegistry',
    CODESOURCE_REGISTER: 'codeSources:registerCodeSource',
    CODESOURCE_UPDATE: 'codeSources:updateCodeSource',
    CODESOURCE_UNREGISTER: 'codeSources:unregisterCodeSource',
    
    CODEREF_RESOLVE: 'codeRef:resolveCodeRef',

    STREAM_INITIALIZE: 'stream:initialize',
    STREAM_OPEN: 'stream:open',

    STREAM_JOURNAL_READ: 'stream:journal:read',
    STREAM_JOURNAL_SAVE: 'stream:journal:save',

    STREAM_NOTE_CREATE: 'stream:note:create',
    STREAM_NOTE_READ: 'stream:note:read',
    STREAM_NOTE_SAVE: 'stream:note:save',
    STREAM_NOTE_RENAME: 'stream:note:rename',
    STREAM_NOTE_DELETE: 'stream:note:delete',
} as const