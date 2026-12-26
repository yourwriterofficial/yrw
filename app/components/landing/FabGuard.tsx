'use client';

import { useEffect } from 'react';

/** Hides the floating WhatsApp button while the page's own WhatsApp buttons or form are on screen, so it never covers them. */
export default function FabGuard() {
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      document.body.toggleAttribute('data-fab-hidden', seen.size > 0);
    });
    document.querySelectorAll('[data-own-whatsapp]').forEach((el) => io.observe(el));
    return () => { io.disconnect(); document.body.removeAttribute('data-fab-hidden'); };
  }, []);
  return null;
}
