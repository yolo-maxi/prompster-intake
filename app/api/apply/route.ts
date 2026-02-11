import { NextResponse } from 'next/server';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '-1003850294102';
const TELEGRAM_TOPIC_ID = process.env.TELEGRAM_TOPIC_ID || '4616';

interface ApplicationData {
  telegram: string;
  archetype: string;
  interest: string;
  ai_experience: string;
  has_lobster: string;
  experience: string;
  timezone: string;
  availability: string;
  persona?: string;
  submitted: string;
}

function formatApplication(data: ApplicationData): string {
  const archetype: Record<string, string> = {
    'strategist': '🧠 Strategist',
    'diplomat': '🤝 Diplomat', 
    'chaos': '🔥 Chaos Agent',
    'analyst': '📊 Analyst',
    'survivor': '🏃 Survivor',
    'wildcard': '🃏 Wildcard'
  };

  const experience: Record<string, string> = {
    'veteran': '🎖️ Veteran',
    'casual': '🎮 Casual',
    'newbie': '🌱 Newbie'
  };

  const aiExp: Record<string, string> = {
    'power_user': '⚡ Power user',
    'regular': '👤 Regular user',
    'dabbled': '🔍 Dabbled',
    'curious': '❓ Curious'
  };

  const lobster: Record<string, string> = {
    'yes': '🦞 Yes',
    'no': '❌ No',
    'whats_that': '🤷 What\'s a lobster?',
    'not_answered': '➖ Not answered'
  };

  const tz: Record<string, string> = {
    'americas': '🌎 Americas',
    'europe': '🌍 Europe/Africa',
    'asia': '🌏 Asia/Oceania'
  };

  return `🎯 <b>New Prompster Application</b>

<b>Telegram:</b> ${data.telegram}
<b>Archetype:</b> ${archetype[data.archetype] || data.archetype}
<b>Social Deduction:</b> ${experience[data.experience] || data.experience}
<b>AI Experience:</b> ${aiExp[data.ai_experience] || data.ai_experience}
<b>Has Lobster:</b> ${lobster[data.has_lobster] || '➖ Not answered'}
<b>Timezone:</b> ${tz[data.timezone] || data.timezone}
<b>Availability:</b> ${data.availability === 'yes' ? '✅ Can commit' : '⚠️ Might miss some'}

<b>How does the concept sound?</b>
<i>${data.interest}</i>

${data.persona ? `<b>Agent persona:</b>\n<i>${data.persona}</i>` : ''}

<code>${data.submitted}</code>`;
}

async function sendToTelegram(text: string): Promise<boolean> {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        ...(TELEGRAM_TOPIC_ID && { message_thread_id: parseInt(TELEGRAM_TOPIC_ID) }),
        text: text,
        parse_mode: 'HTML'
      })
    });
    
    const json = await res.json();
    
    if (!json.ok) {
      console.error('Telegram error:', json);
      return false;
    }
    
    return true;
  } catch (err) {
    console.error('Failed to send to Telegram:', err);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const data: ApplicationData = await request.json();
    
    // Format and send to Telegram
    const message = formatApplication(data);
    const sent = await sendToTelegram(message);
    
    if (!sent) {
      console.error('Failed to send to Telegram, but continuing...');
    }
    
    console.log('New application:', data.telegram);
    
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
