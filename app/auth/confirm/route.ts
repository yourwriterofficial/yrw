import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { resolvePublicOrigin } from '@/lib/edgeHost';

/**
 * Handles server-generated email links (magic link, recovery, invite, etc.)
 * created via supabase.auth.admin.generateLink(). These carry a `token_hash`
 * + `type`, verified here with verifyOtp() — NOT the `code`-based
 * /auth/callback route, which is for client-initiated PKCE flows (login,
 * register) and never receives a usable `code` for admin-generated links.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const { origin: publicOrigin } = resolvePublicOrigin(request.headers, request.url);
  const token_hash = requestUrl.searchParams.get('token_hash');
  const type = requestUrl.searchParams.get('type') as EmailOtpType | null;
  const next = requestUrl.searchParams.get('next');

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });

    if (!error) {
      const redirectUrl = next && next.startsWith('/') ? `${publicOrigin}${next}` : `${publicOrigin}/admin`;

      const response = NextResponse.redirect(redirectUrl);
      response.headers.set('Cache-Control', 'no-store, max-age=0, must-revalidate');
      return response;
    }

    console.error('Auth confirm error:', error);
  }

  // An expired reset link lands on the set-password page, which offers a fresh link
  // right there; other link types fall back to the login page with a message.
  const response = NextResponse.redirect(
    type === 'recovery'
      ? `${publicOrigin}/update-password`
      : `${publicOrigin}/login?message=Verification link expired or invalid. Please log in or request a new one.`
  );
  response.headers.set('Cache-Control', 'no-store, max-age=0, must-revalidate');
  return response;
}
