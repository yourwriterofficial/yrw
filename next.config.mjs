/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-dialog'],
  },
  allowedDevOrigins: ['192.168.1.137', 'localhost'],

  // Inlined at build time and read by PWAUpdater to detect that a new deployment
  // is live. Vercel's own NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA only exists when
  // "Automatically expose System Environment Variables" is enabled, so derive it
  // here instead — the Date.now() fallback still changes on every build.
  env: {
    NEXT_PUBLIC_BUILD_ID:
      process.env.VERCEL_GIT_COMMIT_SHA || `local_${Date.now()}`,
  },

  // Perf: gzip/brotli compression + modern image formats via sharp (already a dep).
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
    ],
  },

  // Old service and order links now land on the portfolio.
  async redirects() {
    return [
      { source: '/academic-writing', destination: '/#services', permanent: true },
      { source: '/content-writing', destination: '/#services', permanent: true },
      { source: '/resume-cv', destination: '/#services', permanent: true },
      { source: '/statistics-fieldwork', destination: '/#services', permanent: true },
      { source: '/custom-research', destination: '/#services', permanent: true },
      { source: '/order/:path*', destination: '/#contact', permanent: true },
      { source: '/register', destination: '/', permanent: true },
      { source: '/dashboard/:path*', destination: '/', permanent: true },
      { source: '/projects/:path*', destination: '/', permanent: true },
      { source: '/developer/:path*', destination: '/', permanent: true },
      { source: '/create', destination: '/', permanent: true },
      { source: '/forums/:path*', destination: '/', permanent: true },
      { source: '/pay/:path*', destination: '/', permanent: true },
    ];
  },

  // Security headers to prevent clickjacking, MIME sniffing, XSS, etc.
  async headers() {
    return [
      {
        // The service worker and manifest are the bootstrap for every other
        // asset — if either is served from cache, a new deployment can never
        // announce itself and the app keeps booting the old build.
        source: '/:file(sw.js|manifest.json)',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
      {
        source: '/:dir(icons)/:file*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            // Keep in sync with the CSP constant in proxy.ts. Both headers
            // are applied, so a mismatch would make the browser enforce the
            // (stricter) intersection — e.g. silently dropping Supabase realtime.
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.supabase.co; font-src 'self'; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-src 'self'; object-src 'none'; base-uri 'self';",
          },
        ],
      },
      {
        // The store pages may be shown inside this site's own dashboard (live preview). No other site may frame them.
        source: '/forums/:slug',
        headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      {
        // The theme demo may be shown inside this site's own admin (one demo preview for every theme). No other site may frame it.
        source: '/developer/preview/:id',
        headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
    ];
  },
};

export default nextConfig;