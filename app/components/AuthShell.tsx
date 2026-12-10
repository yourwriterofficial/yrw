'use client';

import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

/** Plain frame for the admin sign-in: logo, heading and a card. */
export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-primary text-primary flex flex-col">
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold tracking-tight">ResearchWriter</Link>
        <ThemeToggle compact />
      </header>
      <main className="flex-1 flex items-start sm:items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-secondary mt-2 mb-6">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
