// app/components/Seagull.tsx
import React from "react";

export default function Seagull({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M20,70 C60,40 100,40 140,70" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
      <path d="M60,55 C45,40 30,30 15,35" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
      <path d="M100,55 C115,40 130,30 145,35" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
      <circle cx="150" cy="70" r="6" fill="currentColor"/>
      <path d="M156,70 l10,-3 l-10,3 l10,3 z" fill="#f59e0b"/>
    </svg>
  );
}

