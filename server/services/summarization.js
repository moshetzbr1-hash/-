const Anthropic = require('@anthropic-ai/sdk');

function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('מפתח Anthropic חסר');
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

const SYSTEM_PROMPT = `אתה עוזר מומחה לסיכום ותמלול תוכן בעברית.
כל התשובות שלך חייבות להיות בעברית בלבד.
כתוב בצורה ברורה, מסודרת ומובנת.
השתמש בכותרות ונקודות כשזה מתאים.`;

const ACTION_PROMPTS = {
  short_summary: 'סכם את התוכן הבא בצורה קצרה ותמציתית — עד 5 משפטים:',
  long_summary: 'סכם את התוכן הבא בצורה מפורטת — כ-3 עד 5 פסקאות:',
  detailed_summary: `סכם את התוכן הבא בצורה מפורטת מאוד.
כלול: את כל הנקודות החשובות, דוגמאות, מושגים מרכזיים, ומסקנות.`,
  learning_summary: `צור סיכום ללמידה מהתוכן הבא.
כלול:
1. נקודות מפתח ממוספרות
2. מושגים חשובים והסבריהם
3. שאלות חזרה לבדיקת הבנה`,
  ordered_summary: `צור סיכום מלא לפי סדר החומר.
עקוב אחרי המבנה המקורי של התוכן, שמור על הסדר הכרונולוגי/לוגי.`,
};

async function summarize(text, action) {
  const prompt = ACTION_PROMPTS[action];
  if (!prompt) throw new Error('פעולה לא מוכרת');

  const anthropic = getClient();
  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: `${prompt}\n\n---\n\n${text}` }],
  });

  return message.content[0].text;
}

module.exports = { summarize };
