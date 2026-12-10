'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '/#services', label: 'Services' },
  { href: '/#work', label: 'Work' },
  { href: '/#process', label: 'Process' },
  { href: '/#contact', label: 'Contact' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-colors ${scrolled || open ? 'bg-primary/90 backdrop-blur border-b border-theme' : 'bg-transparent'}`}>
      <div className="max-w-[1100px] mx-auto px-[var(--page-gutter)] h-16 flex items-center justify-between">
        <Link href="/" className="font-bold tracking-tight flex items-center gap-2.5 select-none">
          <span className="w-8 h-8 rounded-lg border border-theme flex items-center justify-center text-xs font-black">RW</span>
          ResearchWriter
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-secondary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-primary transition-colors">{l.label}</Link>
          ))}
          <ThemeToggle compact />
        </nav>

        <button className="md:hidden p-2 -mr-2" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <nav className="md:hidden border-t border-theme bg-primary px-[var(--page-gutter)] py-4 flex flex-col gap-4 text-sm">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-secondary hover:text-primary">{l.label}</Link>
          ))}
          <ThemeToggle compact />
        </nav>
      )}
    </header>
  );
}
