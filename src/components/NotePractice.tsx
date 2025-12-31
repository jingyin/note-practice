"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  SOLFEGE_NOTES,
  LETTER_NOTES,
  getLetterFromSolfege,
  getSolfegeFromLetter,
  getRandomSolfege,
  getRandomLetter,
  shuffleArray,
  type SolfegeNote,
  type LetterNote,
} from "@/lib/notes";

export type PracticeMode = "solfege-to-letter" | "letter-to-solfege" | "mixed";

interface NotePracticeProps {
  mode: PracticeMode;
}

interface RecentQuestion {
  question: SolfegeNote | LetterNote;
  direction: "solfege-to-letter" | "letter-to-solfege";
}

interface GameState {
  currentQuestion: SolfegeNote | LetterNote;
  currentDirection: "solfege-to-letter" | "letter-to-solfege";
  options: (SolfegeNote | LetterNote)[];
  score: number;
  totalQuestions: number;
  streak: number;
  bestStreak: number;
  feedback: "correct" | "incorrect" | null;
  selectedAnswer: string | null;
  recentQuestions: RecentQuestion[];
}

const RECENT_QUESTION_LIMIT = 7;
const RECENT_NOTE_IDENTITY_LIMIT = 3;

export function NotePractice({ mode }: NotePracticeProps) {
  const [gameState, setGameState] = useState<GameState>(() =>
    generateNewQuestion(mode)
  );

  function generateNewQuestion(
    practiceMode: PracticeMode,
    prevState?: Partial<GameState>
  ): GameState {
    const recentQuestions = prevState?.recentQuestions ?? [];

    // For mixed mode, randomly pick a direction each question
    const direction: "solfege-to-letter" | "letter-to-solfege" =
      practiceMode === "mixed"
        ? Math.random() < 0.5
          ? "solfege-to-letter"
          : "letter-to-solfege"
        : practiceMode;

    const isSolfegeToLetter = direction === "solfege-to-letter";

    // Get available questions excluding recent ones (same direction, last 7)
    const allQuestions = isSolfegeToLetter ? SOLFEGE_NOTES : LETTER_NOTES;
    const recentForDirection = recentQuestions
      .filter((r) => r.direction === direction)
      .map((r) => r.question);

    // Also exclude notes by identity (any direction, last 3)
    // Use letter note as canonical identity
    const recentNoteIdentities = recentQuestions
      .slice(-RECENT_NOTE_IDENTITY_LIMIT)
      .map((r) =>
        r.direction === "solfege-to-letter"
          ? getLetterFromSolfege(r.question as SolfegeNote)
          : (r.question as LetterNote)
      );

    const availableQuestions = allQuestions.filter((q) => {
      // Check direction-specific dedupe
      if (recentForDirection.includes(q)) return false;

      // Check note identity dedupe
      const noteIdentity = isSolfegeToLetter
        ? getLetterFromSolfege(q as SolfegeNote)
        : (q as LetterNote);
      if (recentNoteIdentities.includes(noteIdentity)) return false;

      return true;
    });

    // Pick from available questions, or fall back to all if somehow all are recent
    const questionPool = availableQuestions.length > 0 ? availableQuestions : allQuestions;
    const question = questionPool[Math.floor(Math.random() * questionPool.length)];

    const correctAnswer = isSolfegeToLetter
      ? getLetterFromSolfege(question as SolfegeNote)
      : getSolfegeFromLetter(question as LetterNote);

    const allOptions = isSolfegeToLetter ? LETTER_NOTES : SOLFEGE_NOTES;
    const wrongOptions = shuffleArray(
      allOptions.filter((opt) => opt !== correctAnswer)
    ).slice(0, 3);
    const options = shuffleArray([correctAnswer, ...wrongOptions]);

    // Update recent questions list
    const newRecentQuestion: RecentQuestion = { question, direction };
    const updatedRecentQuestions = [...recentQuestions, newRecentQuestion].slice(
      -RECENT_QUESTION_LIMIT
    );

    return {
      currentQuestion: question,
      currentDirection: direction,
      options,
      score: prevState?.score ?? 0,
      totalQuestions: prevState?.totalQuestions ?? 0,
      streak: prevState?.streak ?? 0,
      bestStreak: prevState?.bestStreak ?? 0,
      feedback: null,
      selectedAnswer: null,
      recentQuestions: updatedRecentQuestions,
    };
  }

  const handleAnswer = useCallback(
    (answer: string) => {
      const isSolfegeToLetter = gameState.currentDirection === "solfege-to-letter";
      const correctAnswer = isSolfegeToLetter
        ? getLetterFromSolfege(gameState.currentQuestion as SolfegeNote)
        : getSolfegeFromLetter(gameState.currentQuestion as LetterNote);

      const isCorrect = answer === correctAnswer;

      setGameState((prev) => ({
        ...prev,
        feedback: isCorrect ? "correct" : "incorrect",
        selectedAnswer: answer,
        score: isCorrect ? prev.score + 1 : prev.score,
        totalQuestions: prev.totalQuestions + 1,
        streak: isCorrect ? prev.streak + 1 : 0,
        bestStreak: isCorrect
          ? Math.max(prev.bestStreak, prev.streak + 1)
          : prev.bestStreak,
      }));

      setTimeout(() => {
        setGameState((prev) => generateNewQuestion(mode, prev));
      }, 800);
    },
    [mode, gameState.currentQuestion, gameState.currentDirection]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.feedback !== null) return;

      const keyNum = parseInt(e.key);
      if (keyNum >= 1 && keyNum <= 4 && gameState.options[keyNum - 1]) {
        handleAnswer(gameState.options[keyNum - 1] as string);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState.feedback, gameState.options, handleAnswer]);

  const currentDirectionLabel =
    gameState.currentDirection === "solfege-to-letter"
      ? "Solfege to Letter"
      : "Letter to Solfege";

  const accuracy =
    gameState.totalQuestions > 0
      ? Math.round((gameState.score / gameState.totalQuestions) * 100)
      : 0;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Badge variant="secondary">
              {gameState.score}/{gameState.totalQuestions}
            </Badge>
            {gameState.totalQuestions > 0 && (
              <Badge variant="outline">{accuracy}%</Badge>
            )}
          </div>
          <div className="flex gap-2">
            {gameState.streak > 1 && (
              <Badge className="bg-orange-500">Streak: {gameState.streak}</Badge>
            )}
            {gameState.bestStreak > 1 && (
              <Badge variant="secondary">Best: {gameState.bestStreak}</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center py-8">
          {mode === "mixed" && (
            <p className="text-xs text-muted-foreground mb-1">
              {currentDirectionLabel}
            </p>
          )}
          <p className="text-sm text-muted-foreground mb-2">
            {gameState.currentDirection === "solfege-to-letter"
              ? "What letter note is this?"
              : "What solfege note is this?"}
          </p>
          <p className="text-6xl font-bold">{gameState.currentQuestion}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {gameState.options.map((option, index) => {
            const isSelected = gameState.selectedAnswer === option;
            const isSolfegeToLetter = gameState.currentDirection === "solfege-to-letter";
            const correctAnswer = isSolfegeToLetter
              ? getLetterFromSolfege(gameState.currentQuestion as SolfegeNote)
              : getSolfegeFromLetter(gameState.currentQuestion as LetterNote);
            const isCorrect = option === correctAnswer;

            let variant: "default" | "outline" | "destructive" | "secondary" =
              "outline";
            if (gameState.feedback !== null) {
              if (isCorrect) {
                variant = "default";
              } else if (isSelected && !isCorrect) {
                variant = "destructive";
              }
            }

            return (
              <Button
                key={option}
                variant={variant}
                size="lg"
                className={`h-16 text-xl font-semibold ${
                  gameState.feedback !== null && isCorrect
                    ? "bg-green-600 hover:bg-green-600"
                    : ""
                }`}
                onClick={() => handleAnswer(option as string)}
                disabled={gameState.feedback !== null}
              >
                <span className="text-xs text-muted-foreground mr-2">
                  {index + 1}
                </span>
                {option}
              </Button>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Press 1-4 to answer quickly
        </p>
      </CardContent>
    </Card>
  );
}
