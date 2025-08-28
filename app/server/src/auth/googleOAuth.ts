import { Request } from 'express';
import { google } from 'googleapis';

const requiredEnv = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI'] as const;
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.warn(`[env] Missing ${key}. OAuth will fail until configured.`);
  }
}

export type SessionTokens = {
  access_token: string;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
  expiry_date?: number;
};

export async function getOAuthClient() {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  return client;
}

const SCOPES = [
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/webmasters.readonly',
];

export async function getAuthUrl(): Promise<string> {
  const client = await getOAuthClient();
  return client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });
}

export async function handleOAuthCallback(req: Request, code: string): Promise<void> {
  const client = await getOAuthClient();
  const { tokens } = await client.getToken(code);
  (req.session as any).google = {
    tokens,
  } as { tokens: SessionTokens };
  client.setCredentials(tokens);

  const oauth2 = google.oauth2({ version: 'v2', auth: client });
  const profile = await oauth2.userinfo.get();
  (req.session as any).google.email = profile.data.email;
}

export async function getAuthStatus(req: Request) {
  const data = (req.session as any).google as { tokens?: SessionTokens; email?: string } | undefined;
  if (!data?.tokens) {
    return { connected: false };
  }
  const expiresAt = data.tokens.expiry_date ? new Date(data.tokens.expiry_date).toISOString() : null;
  return { connected: true, email: data.email, expiresAt };
}

export async function getAuthedClient(req: Request) {
  const data = (req.session as any).google as { tokens?: SessionTokens } | undefined;
  if (!data?.tokens) {
    throw new Error('Not authenticated');
  }
  const client = await getOAuthClient();
  client.setCredentials(data.tokens);
  // will auto-refresh if refresh_token present
  return client;
}

export async function logout(req: Request) {
  return new Promise<void>((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

