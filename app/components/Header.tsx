'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '/#services', label: 'Services' },
  { href: '/work', label: 'Samples' },
  { href: '/#process', label: 'Process' },
  { href: '/#contact', label: 'Contact' },
];

/** `onDark`: the page starts with a dark band behind the header, so it uses light text until scrolled. */
export default function Header({ onDark = false }: { onDark?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const light = onDark && !scrolled && !open;

  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-colors ${scrolled || open ? 'bg-[var(--bg-primary)]/95 backdrop-blur border-b border-theme' : 'bg-transparent'} ${light ? 'text-[#f6f2e7]' : ''}`}>
      <div className="max-w-[1100px] mx-auto px-[var(--page-gutter)] h-16 flex items-center justify-between">
        <Link href="/" className="font-bold tracking-tight flex items-center gap-2.5 select-none">
          <span className="serif text-xl font-semibold">YourResearchWriter</span>
        </Link>

        <nav className={`hidden md:flex items-center gap-8 text-sm ${light ? 'text-[#d5e2da]' : 'text-secondary'}`}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`transition-colors ${light ? 'hover:text-white' : 'hover:text-primary'}`}>{l.label}</Link>
          ))}
        </nav>

        <button className="md:hidden p-2.5 -mr-2.5" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <nav className="md:hidden border-t border-theme bg-primary px-[var(--page-gutter)] py-4 flex flex-col gap-4 text-sm">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-secondary hover:text-primary">{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
