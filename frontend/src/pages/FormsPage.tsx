import { useEffect, useState } from 'react';
import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { api } from '../services/api';
import { FileText, Download } from 'lucide-react';

interface FormField {
  id: string;
  label: string;
  label_hi: string;
  type: string;
  required: boolean;
}

export function FormsPage() {
  const { toggleListening, speak } = useVoiceSession();
  const [template, setTemplate] = useState<Record<string, unknown> | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [currentField, setCurrentField] = useState<string | null>(null);

  useEffect(() => {
    api.getFormTemplate('pension').then((t) => {
      setTemplate(t);
    }).catch(console.error);
    speak('Pension ka form bharna hai? Boliye "haan" ya microphone press karein.');
  }, []);

  const fields = (template?.fields as FormField[]) || [];

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-swayam-700">
          Forms <span className="text-sm text-swayam-400">फॉर्म</span>
        </h2>
      </div>

      {template && (
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-swayam-500" />
            <div>
              <h3 className="font-medium text-sm">{template.name as string}</h3>
              <p className="text-xs text-gray-400">{template.name_hi as string} · Demo template</p>
            </div>
          </div>

          <div className="space-y-3">
            {fields.map((field) => (
              <div
                key={field.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  currentField === field.id
                    ? 'border-swayam-400 bg-swayam-50'
                    : formData[field.id]
                      ? 'border-green-200 bg-green-50'
                      : 'border-gray-100'
                }`}
              >
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700">
                    {field.label_hi} ({field.label})
                    {field.required && <span className="text-red-400 ml-1">*</span>}
                  </label>
                  {formData[field.id] ? (
                    <p className="text-sm text-swayam-700 mt-0.5">{formData[field.id]}</p>
                  ) : (
                    <p className="text-xs text-gray-400 mt-0.5">Not filled</p>
                  )}
                </div>
                {formData[field.id] && (
                  <span className="text-green-500 text-xs">✓</span>
                )}
              </div>
            ))}
          </div>

          {Object.keys(formData).length === fields.filter(f => f.required).length && (
            <button
              className="w-full mt-4 flex items-center justify-center gap-2 bg-swayam-500 text-white py-3 rounded-xl font-medium hover:bg-swayam-600 transition-colors"
              onClick={() => {
                speak('Form save ho gaya hai.');
              }}
            >
              <Download className="w-4 h-4" />
              Save Form
            </button>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <p className="text-center text-sm text-gray-500">
          Boliye: "Pension ka form bharna hai"
        </p>
        <Waveform />
        <div className="flex justify-center">
          <MicButton onClick={toggleListening} />
        </div>
        <VoiceStatus />
      </div>

      <ConversationHistory />
    </div>
  );
}
