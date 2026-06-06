const OpenAI = require('openai');
const fs = require('fs');

function getClient() {
  if (!process.env.OPENAI_API_KEY) throw new Error('מפתח OpenAI חסר');
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

async function transcribeAudio(filePath) {
  const openai = getClient();
  const transcription = await openai.audio.transcriptions.create({
    file: fs.createReadStream(filePath),
    model: 'whisper-1',
    response_format: 'text',
  });
  return transcription;
}

module.exports = { transcribeAudio };
