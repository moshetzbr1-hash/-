import { useState } from 'react';
import InputSection from './components/InputSection';
import ActionSelector from './components/ActionSelector';
import ResultSection from './components/ResultSection';

export default function App() {
  const [step, setStep] = useState('input');
  const [inputData, setInputData] = useState(null);
  const [result, setResult] = useState(null);
  const [transcription, setTranscription] = useState(null);
  const [currentAction, setCurrentAction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputSubmit = (data) => {
    setInputData(data);
    setStep('action');
    setError(null);
  };

  const processRequest = async (action, overrideInput = null) => {
    setLoading(true);
    setError(null);
    setCurrentAction(action);

    try {
      const formData = new FormData();
      formData.append('action', action);

      const source = overrideInput || inputData;

      if (source.type === 'url') {
        formData.append('inputType', 'url');
        formData.append('url', source.value);
      } else if (source.type === 'text') {
        formData.append('inputType', 'text');
        formData.append('text', source.value);
      } else {
        formData.append('inputType', 'file');
        formData.append('file', source.file);
      }

      const res = await fetch('/api/process', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'שגיאה בעיבוד');

      setResult(data.result);
      if (data.transcription) setTranscription(data.transcription);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleActionSelect = async (action) => {
    setStep('result');
    await processRequest(action);
  };

  const handleConvert = async (newAction) => {
    const baseText = transcription || result;
    if (!baseText) return;
    await processRequest(newAction, { type: 'text', value: baseText });
  };

  const handleReset = () => {
    setStep('input');
    setInputData(null);
    setResult(null);
    setTranscription(null);
    setCurrentAction(null);
    setError(null);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎙️</span>
            <div>
              <h1 className="text-xl font-bold text-gray-800">תמלול וסיכום</h1>
              <p className="text-sm text-gray-500">העלה קובץ או קישור וקבל תמלול או סיכום בעברית</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {step === 'input' && <InputSection onSubmit={handleInputSubmit} />}
        {step === 'action' && (
          <ActionSelector
            inputData={inputData}
            onSelect={handleActionSelect}
            onBack={() => setStep('input')}
          />
        )}
        {step === 'result' && (
          <ResultSection
            result={result}
            transcription={transcription}
            loading={loading}
            error={error}
            action={currentAction}
            onBack={() => setStep('action')}
            onReset={handleReset}
            onConvert={handleConvert}
          />
        )}
      </main>
    </div>
  );
}
