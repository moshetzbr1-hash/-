const ACTIONS = [
  {
    id: 'transcription',
    label: 'תמלול מלא',
    description: 'תמלול מילה במילה של כל התוכן',
    icon: '📝',
    color: 'indigo',
  },
  {
    id: 'short_summary',
    label: 'סיכום קצר',
    description: 'עד 5 משפטים עיקריים',
    icon: '⚡',
    color: 'emerald',
  },
  {
    id: 'long_summary',
    label: 'סיכום ארוך',
    description: '3 עד 5 פסקאות מפורטות',
    icon: '📋',
    color: 'blue',
  },
  {
    id: 'detailed_summary',
    label: 'סיכום מפורט מאוד',
    description: 'כל הנקודות, דוגמאות ומושגים',
    icon: '🔍',
    color: 'violet',
  },
  {
    id: 'learning_summary',
    label: 'סיכום ללמידה',
    description: 'נקודות מפתח, מושגים ושאלות חזרה',
    icon: '🎓',
    color: 'amber',
  },
  {
    id: 'ordered_summary',
    label: 'סיכום לפי סדר החומר',
    description: 'עוקב אחרי המבנה המקורי',
    icon: '📑',
    color: 'rose',
  },
];

const COLOR_CLASSES = {
  indigo: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-100',
  emerald: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100',
  blue: 'bg-blue-50 border-blue-200 hover:border-blue-400 hover:bg-blue-100',
  violet: 'bg-violet-50 border-violet-200 hover:border-violet-400 hover:bg-violet-100',
  amber: 'bg-amber-50 border-amber-200 hover:border-amber-400 hover:bg-amber-100',
  rose: 'bg-rose-50 border-rose-200 hover:border-rose-400 hover:bg-rose-100',
};

function getSourceLabel(inputData) {
  if (inputData.type === 'url') return `🔗 ${inputData.value.substring(0, 50)}${inputData.value.length > 50 ? '...' : ''}`;
  if (inputData.file) return `📁 ${inputData.file.name}`;
  return '';
}

export default function ActionSelector({ inputData, onSelect, onBack }) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <button onClick={onBack} className="text-sm text-gray-400 hover:text-gray-600 mb-4 flex items-center gap-1">
        → חזרה
      </button>

      <div className="bg-gray-50 rounded-xl px-4 py-2.5 mb-6 text-sm text-gray-600 truncate">
        {getSourceLabel(inputData)}
      </div>

      <h2 className="text-lg font-semibold text-gray-700 mb-4">מה תרצה לעשות?</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACTIONS.map(action => (
          <button
            key={action.id}
            onClick={() => onSelect(action.id)}
            className={`text-right p-4 rounded-xl border-2 transition-all ${COLOR_CLASSES[action.color]}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl mt-0.5">{action.icon}</span>
              <div>
                <div className="font-semibold text-gray-800 text-sm">{action.label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{action.description}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
