function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  google: {
    clientId: () => required("GOOGLE_CLIENT_ID"),
    clientSecret: () => required("GOOGLE_CLIENT_SECRET"),
    refreshToken: () => required("GOOGLE_REFRESH_TOKEN"),
    calendarId: () => required("GOOGLE_CALENDAR_ID"),
    serviceAccountEmail: () => required("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
    serviceAccountKey: () => required("GOOGLE_SERVICE_ACCOUNT_KEY"),
    leadsSheetId: () => required("GOOGLE_LEADS_SHEET_ID"),
  },
  resend: {
    apiKey: () => required("RESEND_API_KEY"),
  },
  site: {
    url: () => process.env.NEXT_PUBLIC_SITE_URL || "https://fotovoltaicomarketing.it",
  },
} as const;
