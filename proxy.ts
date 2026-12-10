import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { resolvePublicOrigin } from '@/lib/edgeHost'

// Single canonical Content-Security-Policy. The browser is only ever asked to
// talk to our own origin and Supabase (REST + realtime websockets). Paystack,
// Resend and email are all called server-side, so they are intentionally absent
// from connect-src. Keep this in sync with next.config.mjs.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.supabase.co",
  "font-src 'self'",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ')

export default async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const path = request.nextUrl.pathname

  // Only the admin area needs a signed-in user; every other page is a public portfolio page.
  if (!path.startsWith('/admin')) {
    const response = NextResponse.next({ request })
    response.headers.set('Content-Security-Policy', CSP)
    return response
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { origin: publicOrigin } = resolvePublicOrigin(request.headers, request.url)

  let user: { id: string; email?: string } | null = null
  if (typeof supabase.auth.getClaims === 'function') {
    const { data: claimsData } = await supabase.auth.getClaims()
    const claims = claimsData?.claims as { sub?: string; email?: string } | undefined
    if (claims?.sub) user = { id: claims.sub, email: claims.email }
  }
  if (!user) {
    const { data: { user: fetchedUser } } = await supabase.auth.getUser()
    user = fetchedUser
  }

  const deny = (dest: string) => {
    const response = NextResponse.redirect(new URL(dest, publicOrigin))
    response.headers.set('Content-Security-Policy', CSP)
    return response
  }

  if (!user) return deny('/login')

  const adminEmail = (process.env.ADMIN_EMAIL || 'yourwriterofficial@gmail.com').toLowerCase()
  let isAdmin = user.email?.toLowerCase() === adminEmail
  if (!isAdmin) {
    const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single()
    isAdmin = profile?.is_admin === true
  }
  if (!isAdmin) return deny('/')

  supabaseResponse.headers.set('Content-Security-Policy', CSP)
  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
