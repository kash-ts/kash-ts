// Application environment variables configuration

function cleanValue(val: string | undefined): string {
  if (!val || val.trim() === '') {
    return '';
  }
  return val.replace(/^["']|["']$/g, '');
}

const siteUrl = cleanValue(process.env.NEXT_PUBLIC_SITE_URL);
const yandexMetrikaId = cleanValue(process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID);

const missingVars: string[] = [];
if (!siteUrl) missingVars.push('NEXT_PUBLIC_SITE_URL');

if (missingVars.length > 0) {
  throw new Error(
    `\n[FATAL ERROR] Missing required environment variables in .env:\n` +
      missingVars.map((v) => `  - ${v}`).join('\n') +
      `\n\nPlease specify them in your .env configuration file before starting.\n`
  );
}

export const env = {
  siteUrl,
  yandexMetrikaId,
} as const;
