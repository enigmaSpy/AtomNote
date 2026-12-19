import type { Status } from "@shared/domain/status.types";
import type { CompleteStudySessionOutput } from "@shared/domain/study.types";
import { ElectronIdSchema, type ElectronId } from "@shared/schemas/ids.schema";
import { StudySessionResultSchema } from "@shared/schemas/studySession.schema";
import { validateFileName } from "@shared/utils/fileName";
import { join } from "node:path";
import { fetchFullStudyData } from "./electron-study-read";
import { readJsonWithSchema, writeJsonWithSchema } from "@main/utils/json";
import { ElectronsDiscSchema, type ElectronMeta } from "@shared/schemas/electron.schema";
import { applySessionResults } from "@shared/utils/applySessionResult";
import { calculateAverageMastery } from "@shared/utils/mastery";
import { FlashcardsDiscSchema } from "@shared/schemas/flashcard.schema";
import { QuizzesDiscSchema } from "@shared/schemas/quiz.schema";

export async function completeStudySession(rootPath: string, atomName: string, electronId:ElectronId, rawPayload:unknown):Promise<Status<CompleteStudySessionOutput>> {
    const validation = StudySessionResultSchema.safeParse(rawPayload);
    if(!validation.success||!ElectronIdSchema.safeParse(electronId).success)return{
        status: 'error',
        code: 'ERR_INVALID_INPUT',
        details: 'Invalid study sessio payload'
    }
    if(!validateFileName(atomName).valid)return{
        status: 'error',
        code: 'ERR_INVALID_NAME'
    }
    const payload = validation.data;

    const atomPath = join(rootPath, atomName);
    const flashcardsPath = join(atomPath, '__study__', 'flashcards.json');
    const quizzesPath = join(atomPath, '__study__', 'quizzes.json');
    const electronPath = join(atomPath, '.atom_data', 'electrons.json');

    try {
        const [flashcardsRes, quizzesRes, electronsRes] = await Promise.all([
            fetchFullStudyData(atomPath, 'flashcards'),
            fetchFullStudyData(atomPath, 'quizzes'),
            readJsonWithSchema(electronPath, ElectronsDiscSchema)
        ]);
        if(flashcardsRes.status === 'error') return flashcardsRes;
        if(quizzesRes.status === 'error') return quizzesRes;
        if(electronsRes.status !== 'ok') return {
            status: 'error',
            code: 'ERR_ELECTRON_INVALID',
            details: electronPath
        }

        const electron = electronsRes.data[electronId];
        if(!electron) return{
            status: 'error',
            code: 'ERR_ELECTRON_META_NOT_FOUND',
            details: electronId
        }

        const prevFlashcards = flashcardsRes.data;
        const prevQuizzes = quizzesRes.data;

        let flashcards = prevFlashcards;
        let quizzes = prevQuizzes;
        const now = new Date().toISOString();

        if(payload.kind === 'flashcards'){
            const deck = flashcards[electronId];
            if(!deck)return{
                status: 'error',
                code: 'ERR_FLASHCARD_NOT_FOUND'
            }

            const updatedItems = applySessionResults(
                deck.items,
                payload.items
            );
            if(!updatedItems)return{
                status: 'error',
                code: 'ERR_FLASHCARD_INVALID',
                details: 'session does not match deck'
            }

            flashcards = {
                ...flashcards,
                [electronId]:{
                    ...deck,
                    items: updatedItems,
                    lastStudiedAt: now
                }
            }
        }else{
            const deck = quizzes[electronId];
            if(!deck)return{
                status: 'error',
                code: 'ERR_QUIZ_NOT_FOUND'
            }

            const updatedItems = applySessionResults(
                deck.items,
                payload.items
            );
            if(!updatedItems)return{
                status: 'error',
                code: 'ERR_QUIZ_INVALID',
                details: 'seSion does not match deck'
            };
            
            quizzes={
                ...quizzes,
                [electronId]:{
                    ...deck,
                    items: updatedItems,
                    lastStudiedAt: now
                }
            }
        }

        const flashcardDeck = flashcards[electronId];
        const quizDeck = quizzes[electronId];

        const masteryValues: number[] =[];

        if(flashcardDeck?.lastStudiedAt){
            masteryValues.push(
                ...flashcardDeck.items.map(item=>item.mastery)
            );
        }
        if(quizDeck?.lastStudiedAt){
            masteryValues.push(
                ...quizDeck.items.map(item=>item.mastery)
            );
        }
        const updatedElectron: ElectronMeta ={
            ...electron,
            mastery: calculateAverageMastery(masteryValues),
            masteryEvaluatedAt: now,
            updatedAt: now
        }
        const updatedElectrons = {
            ...electronsRes.data,
            [electronId]: updatedElectron
        }

        const studyWriteResult = payload.kind === 'flashcards'
            ? await writeJsonWithSchema(flashcardsPath, FlashcardsDiscSchema, flashcards)
            : await writeJsonWithSchema(quizzesPath, QuizzesDiscSchema, quizzes);

        if(studyWriteResult.status !== 'ok')return{
            status: 'error',
            code: payload.kind === 'flashcards'
                ? 'ERR_FLASHCARD_WRITE_FAILED'
                : 'ERR_QUIZ_WRITE_FAILED',
            details: studyWriteResult.status
        }

        let metaFailure: string|null = null;
        try {
            const electronWriteResult = await writeJsonWithSchema(electronPath, ElectronsDiscSchema, updatedElectrons);
            if(electronWriteResult.status !== 'ok'){
                metaFailure = electronWriteResult.status;
            }
        } catch (error) {
            metaFailure = String(error);
        }
        
        if(metaFailure !== null){
            let rollbackFailed = false;
            try {
                const rollbackResult = payload.kind === 'flashcards'
                    ? await writeJsonWithSchema(flashcardsPath, FlashcardsDiscSchema, prevFlashcards)
                    : await writeJsonWithSchema(quizzesPath, QuizzesDiscSchema, prevQuizzes);
                rollbackFailed = rollbackResult.status !== 'ok';
            } catch (error) {
                rollbackFailed = true;
            }
            if(rollbackFailed){
                console.error(`Study session rollback failed: `, atomPath, electronId);
            }
            return{
                status: 'error',
                code: 'ERR_ELECTRON_WRITE_FAILED',
                details: rollbackFailed?`${metaFailure} rollback faisled`: metaFailure
            }
        }
        return {
            status: 'ok',
            data:{
                electronMeta: updatedElectron,
                study:{
                    lastStudiedAt:{
                        flashcards: flashcardDeck?.lastStudiedAt ?? null,
                        quizzes: quizDeck?.lastStudiedAt??null
                    },
                    flashcards: Object.fromEntries((flashcardDeck?.items??[]).map(item=>[item.id, item])),
                    quizzes: Object.fromEntries((quizDeck?.items??[]).map(item=>[item.id, item]))
                }
            }
        }
    } catch (error) {
        return{
            status: 'error',
            code: 'ERR_UNKNOWN',
            details: String(error)
        }
    }

}