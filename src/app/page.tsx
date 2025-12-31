"use client";

import { NotePractice } from "@/components/NotePractice";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <NotePractice mode="mixed" />
    </div>
  );
}
