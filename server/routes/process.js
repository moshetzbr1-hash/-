const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { processUrl } = require('../services/urlProcessor');
const { processFile, extractAudioFromVideo } = require('../services/fileProcessor');
const { transcribeAudio } = require('../services/transcription');
const { summarize } = require('../services/summarization');

const router = express.Router();

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
});

function cleanup(...paths) {
  for (const p of paths) {
    if (p && fs.existsSync(p)) {
      try { fs.unlinkSync(p); } catch {}
    }
  }
}

router.post('/process', upload.single('file'), async (req, res) => {
  const filePath = req.file?.path;
  let audioPath = null;

  try {
    const { action, url, inputType, text: rawText } = req.body;
    let text = '';

    if (inputType === 'url') {
      if (!url) return res.status(400).json({ error: 'לא הוזן קישור' });
      text = await processUrl(url);

    } else if (inputType === 'text') {
      // Convert existing transcription to a different format
      if (!rawText) return res.status(400).json({ error: 'לא התקבל טקסט' });
      text = rawText;

    } else if (req.file) {
      const fileResult = await processFile(req.file);

      if (fileResult.type === 'text') {
        text = fileResult.content;
      } else if (fileResult.type === 'audio') {
        text = await transcribeAudio(fileResult.path);
      } else if (fileResult.type === 'video') {
        audioPath = await extractAudioFromVideo(fileResult.path);
        const stat = fs.statSync(audioPath);
        if (stat.size > 25 * 1024 * 1024)
          return res.status(400).json({ error: 'הסרטון ארוך מדי. נסה סרטון קצר יותר.' });
        text = await transcribeAudio(audioPath);
      }
    } else {
      return res.status(400).json({ error: 'לא הוזן קישור, קובץ או טקסט' });
    }

    if (!text || text.trim().length === 0)
      return res.status(400).json({ error: 'לא ניתן לחלץ תוכן מהקלט' });

    let result;
    if (action === 'transcription') {
      result = text;
    } else {
      result = await summarize(text, action);
    }

    // Return the original transcription only when summarizing (for the "convert" feature)
    const transcription = action !== 'transcription' ? text : null;
    res.json({ result, transcription });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'שגיאה לא צפויה' });
  } finally {
    cleanup(filePath, audioPath);
  }
});

module.exports = router;
