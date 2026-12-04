/**
 * TEMPORARY — OAuth2 refresh token generator.
 * DELETE this file after obtaining the new GOOGLE_REFRESH_TOKEN.
 */
import { google } from "googleapis";
import { NextRequest, NextResponse, connection } from "next/server";

const REDIRECT_URI = "http://localhost:3000/api/auth/callback";

function getClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    REDIRECT_URI,
  );
}

export async function GET(req: NextRequest) {
  // Risposta sempre per richiesta: con Cache Components un GET senza dati runtime verrebbe prerenderizzato.
  await connection();
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  const client = getClient();

  // Step 1 — no code yet: redirect to Google consent screen
  if (!code) {
    const authUrl = client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent", // forces Google to return a new refresh_token
      scope: ["https://www.googleapis.com/auth/calendar"],
    });
    return NextResponse.redirect(authUrl);
  }

  // Step 2 — code received: exchange for tokens
  try {
    const { tokens } = await client.getToken(code);
    const html = `
<!DOCTYPE html>
<html>
<head><title>Refresh Token</title>
<style>
  body { font-family: monospace; background: #0a0a0a; color: #e5e5e5; padding: 40px; }
  h1 { color: #4f6ef7; }
  .token { background: #1a1a1a; border: 1px solid #333; padding: 20px; border-radius: 8px; word-break: break-all; font-size: 14px; color: #4ade80; }
  .warn { color: #f59e0b; margin-top: 20px; }
</style>
</head>
<body>
  <h1>✅ Nuovo Refresh Token ottenuto</h1>
  <p>Copia questo valore e aggiornalo in <code>.env.local</code> e su Vercel come <code>GOOGLE_REFRESH_TOKEN</code>:</p>
  <div class="token">${tokens.refresh_token ?? "⚠️ refresh_token non presente — assicurati che prompt=consent sia attivo e riprova"}</div>
  <p class="warn">⚠️ Elimina subito il file <code>src/app/api/auth/callback/route.ts</code> dopo aver copiato il token.</p>
  <hr style="border-color:#333;margin:30px 0">
  <p style="color:#666">Access token (non serve salvarlo): ${tokens.access_token}</p>
</body>
</html>`;
    return new NextResponse(html, { headers: { "Content-Type": "text/html" } });
  } catch (err) {
    return new NextResponse(`Errore: ${err}`, { status: 500 });
  }
}
