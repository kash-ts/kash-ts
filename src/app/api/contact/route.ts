import { NextResponse } from 'next/server';

const MAX_NAME_LENGTH = 50;
const MAX_EMAIL_LENGTH = 100;
const MIN_MESSAGE_LENGTH = 50;
const MAX_MESSAGE_LENGTH = 1024;

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const TELEGRAM_RE = /^(?:@|(?:https?:\/\/)?t\.me\/)[a-zA-Z0-9_]{5,32}\/?$/;

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function cleanEnvValue(val: string | undefined): string {
  if (!val || val.trim() === '') return '';
  return val.trim().replace(/^["']|["']$/g, '');
}

export async function POST(request: Request) {
  const botToken = cleanEnvValue(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = cleanEnvValue(process.env.TELEGRAM_CHAT_ID);

  if (!botToken || !chatId) {
    console.error('Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID env variables');
    return NextResponse.json(
      { error: 'Сервер не настроен для отправки сообщений' },
      { status: 500 }
    );
  }

  let body: { name?: unknown; email?: unknown; message?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный JSON' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const contact = typeof body.email === 'string' ? body.email.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > MAX_NAME_LENGTH) {
    return NextResponse.json(
      { error: `Имя должно содержать от 2 до ${MAX_NAME_LENGTH} символов` },
      { status: 400 }
    );
  }

  if (
    !contact ||
    contact.length > MAX_EMAIL_LENGTH ||
    (!EMAIL_RE.test(contact) && !TELEGRAM_RE.test(contact))
  ) {
    return NextResponse.json(
      { error: 'Некорректный формат email или Telegram' },
      { status: 400 }
    );
  }

  if (message.length < MIN_MESSAGE_LENGTH || message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        error: `Сообщение должно содержать от ${MIN_MESSAGE_LENGTH} до ${MAX_MESSAGE_LENGTH} символов`,
      },
      { status: 400 }
    );
  }

  const text = [
    '<b>Новое сообщение с портфолио</b>',
    '',
    `<b>Имя:</b> ${escapeHtml(name)}`,
    `<b>Контакт:</b> ${escapeHtml(contact)}`,
    '',
    '<b>Сообщение:</b>',
    escapeHtml(message),
  ].join('\n');

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (!tgRes.ok) {
      const errorText = await tgRes.text().catch(() => '');
      console.error('Telegram API error:', tgRes.status, errorText);
      return NextResponse.json(
        { error: 'Не удалось отправить сообщение в Telegram' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Failed to reach Telegram API:', err);
    return NextResponse.json(
      { error: 'Ошибка соединения с Telegram API' },
      { status: 502 }
    );
  }
}
