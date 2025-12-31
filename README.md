# Note Practice

A web app for practicing the mapping between solfege notes (Do, Re, Mi, Fa, Sol, La, Si) and letter notes (C, D, E, F, G, A, B).

## Features

- **Mixed practice mode**: Questions randomly alternate between both directions:
  - Solfege to Letter (Do → C)
  - Letter to Solfege (C → Do)
- **Keyboard shortcuts**: Press 1-4 to quickly answer
- **Score tracking**: Running score, accuracy percentage, current streak, and best streak
- **Smart deduplication**:
  - Won't repeat the same question (direction + note) within the last 7 questions
  - Won't repeat the same underlying note within the last 3 questions, regardless of direction

## Reference Chart

| Solfege | Letter |
|---------|--------|
| Do      | C      |
| Re      | D      |
| Mi      | E      |
| Fa      | F      |
| Sol     | G      |
| La      | A      |
| Si      | B      |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start practicing.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui components
