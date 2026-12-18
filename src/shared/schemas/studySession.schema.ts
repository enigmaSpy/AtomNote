import { z } from "zod";
import {
    FlashcardIdSchema,
    QuizQuestionIdSchema
} from "./ids.schema";

export const FlashcardSessionResultSchema = z.object({
    kind: z.literal('flashcards'),
    items: z.array(
        z.object({
            id: FlashcardIdSchema,
            attempts: z.number().int().positive()
        })
    ).min(1)
});

export const QuizSessionResultSchema = z.object({
    kind: z.literal('quizzes'),
    items: z.array(
        z.object({
            id: QuizQuestionIdSchema,
            attempts: z.number().int().positive()
        })
    ).min(1)
});

export const StudySessionResultSchema = z.discriminatedUnion(
    'kind',[ FlashcardSessionResultSchema,QuizSessionResultSchema]
);

export type StudySessionResult = z.infer<
    typeof StudySessionResultSchema
>;