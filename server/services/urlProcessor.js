const { YoutubeTranscript } = require('youtube-transcript');
const axios = require('axios');
const cheerio = require('cheerio');

function isYouTubeUrl(url) {
  return /youtube\.com|youtu\.be/.test(url);
}

function extractYouTubeId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

async function processYouTubeUrl(url) {
  const videoId = extractYouTubeId(url);
  if (!videoId) throw new Error('לא ניתן לזהות את מזהה הסרטון מהקישור');

  // Try Hebrew first, then any available language
  for (const lang of ['he', 'iw', undefined]) {
    try {
      const opts = lang ? { lang } : {};
      const transcript = await YoutubeTranscript.fetchTranscript(videoId, opts);
      if (transcript && transcript.length > 0) {
        return transcript.map(t => t.text).join(' ');
      }
    } catch {
      // try next language
    }
  }

  throw new Error(
    'לא נמצאו כתוביות לסרטון זה ב-YouTube. ' +
    'כדי לתמלל סרטון ללא כתוביות, הורד אותו ועלה אותו כקובץ וידאו.'
  );
}

async function processWebUrl(url) {
  let response;
  try {
    response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      maxRedirects: 5,
    });
  } catch (err) {
    throw new Error(`לא ניתן לגשת לקישור: ${err.message}`);
  }

  const contentType = response.headers['content-type'] || '';
  if (!contentType.includes('html')) {
    throw new Error('הקישור אינו מוביל לדף טקסט. נסה להעלות את הקובץ ישירות.');
  }

  const $ = cheerio.load(response.data);
  $('script, style, nav, footer, header, aside, iframe, noscript').remove();

  // Try to find main content area
  const selectors = ['main', 'article', '[role="main"]', '.content', '#content', 'body'];
  let text = '';
  for (const sel of selectors) {
    const el = $(sel);
    if (el.length) {
      text = el.text().replace(/\s+/g, ' ').trim();
      if (text.length > 200) break;
    }
  }

  if (text.length < 100) {
    throw new Error(
      'לא ניתן לחלץ תוכן מהקישור. ייתכן שהדף דורש התחברות, הוא דף וידאו, או שהגישה חסומה.'
    );
  }

  return text.substring(0, 60000);
}

async function processUrl(url) {
  if (isYouTubeUrl(url)) return processYouTubeUrl(url);
  return processWebUrl(url);
}

module.exports = { processUrl };
