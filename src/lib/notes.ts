export type SolfegeNote = "Do" | "Re" | "Mi" | "Fa" | "Sol" | "La" | "Si";
export type LetterNote = "C" | "D" | "E" | "F" | "G" | "A" | "B";

export interface NoteMapping {
  solfege: SolfegeNote;
  letter: LetterNote;
}

export const NOTE_MAPPINGS: NoteMapping[] = [
  { solfege: "Do", letter: "C" },
  { solfege: "Re", letter: "D" },
  { solfege: "Mi", letter: "E" },
  { solfege: "Fa", letter: "F" },
  { solfege: "Sol", letter: "G" },
  { solfege: "La", letter: "A" },
  { solfege: "Si", letter: "B" },
];

export const SOLFEGE_NOTES: SolfegeNote[] = NOTE_MAPPINGS.map((n) => n.solfege);
export const LETTER_NOTES: LetterNote[] = NOTE_MAPPINGS.map((n) => n.letter);

export function getLetterFromSolfege(solfege: SolfegeNote): LetterNote {
  const mapping = NOTE_MAPPINGS.find((n) => n.solfege === solfege);
  if (!mapping) throw new Error(`Unknown solfege note: ${solfege}`);
  return mapping.letter;
}

export function getSolfegeFromLetter(letter: LetterNote): SolfegeNote {
  const mapping = NOTE_MAPPINGS.find((n) => n.letter === letter);
  if (!mapping) throw new Error(`Unknown letter note: ${letter}`);
  return mapping.solfege;
}

export function getRandomSolfege(): SolfegeNote {
  return SOLFEGE_NOTES[Math.floor(Math.random() * SOLFEGE_NOTES.length)];
}

export function getRandomLetter(): LetterNote {
  return LETTER_NOTES[Math.floor(Math.random() * LETTER_NOTES.length)];
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
