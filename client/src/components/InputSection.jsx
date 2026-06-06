import { useState, useRef } from 'react';

const TABS = [
  { id: 'url', label: 'קישור', icon: '🔗' },
  { id: 'video', label: 'וידאו', icon: '🎬' },
  { id: 'audio', label: 'אודיו', icon: '🎵' },
  { id: 'document', label: 'מסמך', icon: '📄' },
];

const ACCEPT = {
  video: '.mp4,.mov,.avi,.mkv,.webm',
  audio: '.mp3,.wav,.m4a,.ogg,.flac,.aac,.webm',
  document: '.pdf,.doc,.docx',
};

export default function InputSection({ onSubmit }) {
  const [tab, setTab] = useState('url');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (f) => {
    if (f) setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); }
  };

  const handleSubmit = () => {
    if (tab === 'url') {
      if (!url.trim()) return alert('נא להזין קישור');
      onSubmit({ type: 'url', value: url.trim() });
    } else {
      if (!file) return alert('נא לבחור קובץ');
      onSubmit({ type: 'file', file, fileType: tab });
    }
  };

  const isReady = tab === 'url' ? url.trim().length > 0 : !!file;

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">בחר מקור תוכן</h2>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setFile(null); setUrl(''); }}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t.id
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* URL Tab */}
      {tab === 'url' && (
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">
            הכנס קישור (YouTube, אתר, או כל קישור אחר)
          </label>
          <input
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && isReady && handleSubmit()}
            placeholder="https://..."
            dir="ltr"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
          />
          <p className="text-xs text-gray-400 mt-2">
            קישורי YouTube עובדים הכי טוב עם סרטונים שיש להם כתוביות
          </p>
        </div>
      )}

      {/* File Tabs */}
      {tab !== 'url' && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragging
              ? 'border-indigo-400 bg-indigo-50'
              : 'border-gray-300 hover:border-indigo-300 hover:bg-gray-50'
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT[tab]}
            className="hidden"
            onChange={e => handleFile(e.target.files[0])}
          />
          {file ? (
            <div>
              <div className="text-4xl mb-2">✅</div>
              <p className="text-sm font-medium text-gray-700">{file.name}</p>
              <p className="text-xs text-gray-400 mt-1">
                {(file.size / (1024 * 1024)).toFixed(1)} MB
              </p>
              <button
                onClick={e => { e.stopPropagation(); setFile(null); }}
                className="mt-2 text-xs text-red-400 hover:text-red-600"
              >
                הסר
              </button>
            </div>
          ) : (
            <div>
              <div className="text-4xl mb-3">
                {TABS.find(t => t.id === tab)?.icon}
              </div>
              <p className="text-sm font-medium text-gray-600">גרור לכאן או לחץ לבחירת קובץ</p>
              <p className="text-xs text-gray-400 mt-1">
                {tab === 'video' && 'MP4, MOV, AVI, MKV, WebM'}
                {tab === 'audio' && 'MP3, WAV, M4A, OGG, FLAC, AAC'}
                {tab === 'document' && 'PDF, Word (DOC, DOCX)'}
              </p>
            </div>
          )}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!isReady}
        className={`mt-6 w-full py-3 rounded-xl font-medium text-sm transition-all ${
          isReady
            ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        המשך לבחירת פעולה →
      </button>
    </div>
  );
}
