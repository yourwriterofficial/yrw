# Supabase Auth email templates — Developa (`ijijpzurrgaylnomygys`)

Paste each file into **Supabase Dashboard → Authentication → Emails** for the `developa-me` project (`ijijpzurrgaylnomygys`):

| File | Supabase template | Subject |
|---|---|---|
| `confirm-signup.html` | Confirm signup | Confirm your email |
| `invite-user.html` | Invite user | You have been invited to Developa |
| `magic-link.html` | Magic link | Your Developa sign-in link |
| `change-email.html` | Change email address | Confirm your new email |
| `reset-password.html` | Reset password | Reset your password |
| `reauthentication.html` | Reauthentication | Confirm it is you |

## Design & fixes over stock / YRW templates
- Matches Developa's `modernLayout` email design (`#f1f5f9` slate background, crisp `#ffffff` card, `#6d28d9` accent stripe & buttons, Outlook `<v:roundrect>` fallback, and dynamic `{{ .SiteURL }}`).
- Includes both the primary action button and the 6-digit `{{ .Token }}` OTP code where supported.
- Fixes `reset-password.html` to always build a valid `/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/update-password` URL under `{{ .SiteURL }}` so password recovery works cross-browser and whether initiated from `/login` or Supabase Dashboard.
