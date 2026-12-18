import type { QuizAnswer } from "@shared/schemas/quiz.schema";

export function checkQuizAnswers(answers: QuizAnswer[], selectedAnswers: Set<number>): boolean {
    return (
        answers.some(answer => answer.isCorrect) &&
        answers.every((answer, index) => answer.isCorrect === selectedAnswers.has(index))
    );
}