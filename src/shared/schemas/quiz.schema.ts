import {z} from 'zod'
import { ElectronIdSchema, QuizQuestionIdSchema } from './ids.schema'

export const QuizAnswerSchema = z.object({
  answer: z.string(),
  isCorrect: z.boolean(),
});

export const QuizQuestionSchema = z.object({
  id: QuizQuestionIdSchema,
  question: z.string(),
  answers: z.array(QuizAnswerSchema)
    .min(2)
    .refine(
        answers => answers.some(answer => answer.isCorrect),
        "Question must have cointains correct answer"
    ),
  mastery: z.number().min(0).max(1).default(0),
});

export const QuizDeckSchema = z.object({
  lastStudiedAt: z.string().nullable().default(null),
  items: z.array(QuizQuestionSchema)
})

export const QuizzesDiscSchema = z.record(
  ElectronIdSchema,
  QuizDeckSchema
)
export type QuizzesDisc = z.infer<typeof QuizzesDiscSchema>
export type QuizAnswer = z.infer<typeof QuizAnswerSchema>
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>
export type QuizDeck = z.infer<typeof QuizDeckSchema>