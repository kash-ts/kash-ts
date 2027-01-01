import { NextResponse } from 'next/server';

interface TelegramUser {
  id: number;
  username?: string;
  first_name?: string;
}

interface TelegramChat {
  id: number;
  type: string;
}

interface TelegramUpdate {
  message?: {
    text?: string;
    from?: TelegramUser;
    chat?: TelegramChat;
  };
}

function cleanEnvValue(val: string | undefined): string {
  if (!val || val.trim() === '') return '';
  return val.trim().replace(/^["']|["']$/g, '');
}

export async function POST(request: Request) {
  const botToken = cleanEnvValue(process.env.TELEGRAM_BOT_TOKEN);
  const webhookSecret = cleanEnvValue(process.env.TELEGRAM_WEBHOOK_SECRET);

  if (!botToken) {
    console.error('Missing TELEGRAM_BOT_TOKEN env variable');
    return NextResponse.json({ error: 'Bot token not configured' }, { status: 500 });
  }

  // Optional webhook secret check if TELEGRAM_WEBHOOK_SECRET is configured
  if (webhookSecret) {
    const headerSecret = request.headers.get('x-telegram-bot-api-secret-token');
    if (headerSecret !== webhookSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  let update: TelegramUpdate;
  try {
    update = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const message = update.message;
  const text = message?.text?.trim() ?? '';
  const chatId = message?.chat?.id;
  const userId = message?.from?.id;

  if (!chatId || !/^\/start(?:@\w+)?(?:\s|$)/.test(text)) {
    return NextResponse.json({ ok: true });
  }

  const lines = [
    `<b>Chat ID:</b> <code>${chatId}</code>`,
    `<b>User ID:</b> <code>${userId ?? 'неизвестно'}</code>`,
  ];

  if (message?.from?.username) {
    lines.push(`<b>Username:</b> @${message.from.username}`);
  }

  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'HTML',
      }),
    });
  } catch (err) {
    console.error('Failed to send /start reply:', err);
  }

  return NextResponse.json({ ok: true });
}
