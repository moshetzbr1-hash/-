import { useState } from 'react';

const ACTION_LABELS = {
  transcription: 'תמלול מלא',
  short_summary: 'סיכום קצר',
  long_summary: 'סיכום ארוך',
  detailed_summary: 'סיכום מפורט מאוד',
  learning_summary: 'סיכום ללמידה',
  ordered_summary: 'סיכום לפי סדר החומר',
};

const CONVERT_OPTIONS = [
  { id: 'short_summary', label: 'סיכום קצר' },
  { id: 'long_summary', label: 'סיכום ארוך' },
  { id: 'detailed_summary', label: 'סיכום מפורט מאוד' },
  { id: 'learning_summary', label: 'סיכום ללמידה' },
  { id: 'ordered_summary', label: 'סיכום לפי סדר החומר' },
];

export default function ResultSection({ result, transcription, loading, error, action, onBack, onReset, onConvert }) {
  const [copied, setCopied] = useState(false);
  const [showTranscription, setShowTranscription] = useState(false);

  const handleCopy = async () => {
    const text = showTranscription ? transcription : result;
    await navigator.clipboard.writeText(text || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = showTranscription ? transcription : result;
    if (!text) return;
    const label = showTranscription ? 'תמלול' : ACTION_LABELS[action] || 'תוצאה';
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${label}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-10 text-center">
        <div className="inline-block w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
        <p className="text-gray-600 font-medium">מעבד את התוכן...</p>
        <p className="text-sm text-gray-400 mt-1">זה עשוי לקחת כמה שניות</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <p className="text-red-700 font-medium text-sm">⚠️ שגיאה</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onBack} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
            נסה פעולה אחרת
          </button>
          <button onClick={onReset} className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm hover:bg-indigo-700">
            התחל מחדש
          </button>
        </div>
      </div>
    );
  }

  const displayText = showTranscription ? transcription : result;

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={onReset} className="text-sm text-gray-400 hover:text-gray-600">
          התחל מחדש
        </button>
        <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          {ACTION_LABELS[action]}
        </span>
      </div>

      {/* Toggle between result and source transcription */}
      {transcription && action !== 'transcription' && (
        <div className="flex gap-2 mb-4 bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setShowTranscription(false)}
            className={`flex-1 py-2 text-sm rounded-lg transition-all ${
              !showTranscription ? 'bg-white shadow text-gray-800 font-medium' : 'text-gray-500'
            }`}
          >
            {ACTION_LABELS[action]}
          </button>
          <button
            onClick={() => setShowTranscription(true)}
            className={`flex-1 py-2 text-sm rounded-lg transition-all ${
              showTranscription ? 'bg-white shadow text-gray-800 font-medium' : 'text-gray-500'
            }`}
          >
            תמלול מקורי
          </button>
        </div>
      )}

      {/* Result text */}
      <div className="bg-gray-50 rounded-xl p-4 min-h-40 max-h-[500px] overflow-y-auto mb-4">
        <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
          {displayText}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={handleCopy}
          className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2"
        >
          {copied ? '✅ הועתק!' : '📋 העתק'}
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2"
        >
          ⬇️ הורד קובץ
        </button>
      </div>

      {/* Convert to another format */}
      {(transcription || result) && (
        <div>
          <p className="text-xs text-gray-400 mb-2 font-medium">המר לפורמט אחר:</p>
          <div className="flex flex-wrap gap-2">
            {CONVERT_OPTIONS.filter(o => o.id !== action).map(opt => (
              <button
                key={opt.id}
                onClick={() => onConvert(opt.id)}
                className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-indigo-100 hover:text-indigo-700 rounded-lg text-gray-600 transition-colors"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
