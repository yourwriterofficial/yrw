import type { Viewport } from 'next';

// The reply box stays above the on-screen keyboard where the browser supports it.
export const viewport: Viewport = {
  themeColor: '#f5f0e6',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export default function InboxLayout({ children }: { children: React.ReactNode }) {
  return children;
}
