const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const ffmpeg = require('fluent-ffmpeg');

// Use system ffmpeg on Railway, or the npm installer for local dev
try {
  const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
  ffmpeg.setFfmpegPath(ffmpegInstaller.path);
} catch {
  // ffmpeg already available in PATH (Railway with nixpacks)
}

const AUDIO_EXTS = new Set(['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.webm', '.aac']);
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.avi', '.mkv', '.webm']);
const MAX_WHISPER_BYTES = 25 * 1024 * 1024; // 25 MB

async function processFile(file) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (ext === '.pdf') {
    const buffer = fs.readFileSync(file.path);
    const data = await pdfParse(buffer);
    if (!data.text || data.text.trim().length < 10)
      throw new Error('לא ניתן לחלץ טקסט מה-PDF. ייתכן שהוא סרוק כתמונה.');
    return { type: 'text', content: data.text };
  }

  if (ext === '.docx' || ext === '.doc') {
    const result = await mammoth.extractRawText({ path: file.path });
    if (!result.value || result.value.trim().length < 10)
      throw new Error('לא ניתן לחלץ טקסט מהקובץ.');
    return { type: 'text', content: result.value };
  }

  if (AUDIO_EXTS.has(ext)) {
    if (file.size > MAX_WHISPER_BYTES)
      throw new Error('קובץ האודיו גדול מ-25MB. נסה לקצר את הקובץ.');
    return { type: 'audio', path: file.path };
  }

  if (VIDEO_EXTS.has(ext)) {
    return { type: 'video', path: file.path };
  }

  throw new Error(`סוג קובץ לא נתמך: ${ext}`);
}

function extractAudioFromVideo(videoPath) {
  const audioPath = videoPath + '_audio.mp3';
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()
      .audioCodec('libmp3lame')
      .audioQuality(5)
      .output(audioPath)
      .on('end', () => resolve(audioPath))
      .on('error', err => reject(new Error(`שגיאה בחילוץ אודיו מהסרטון: ${err.message}`)))
      .run();
  });
}

module.exports = { processFile, extractAudioFromVideo };
