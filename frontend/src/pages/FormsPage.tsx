import { useEffect, useState } from 'react';
import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { api } from '../services/api';
import { FileText, Download, Check } from 'lucide-react';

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
  const filledCount = Object.keys(formData).length;
  const requiredCount = fields.filter(f => f.required).length;
  const progress = requiredCount > 0 ? (filledCount / requiredCount) * 100 : 0;

  return (
    <div className="max-w-2xl mx-auto px-gutter py-8 space-y-6">
      <div>
        <h1 className="font-editorial text-title text-forest">Forms</h1>
        <p className="text-support text-ink-tertiary mt-0.5">फॉर्म · Government form assistance</p>
      </div>

      {template && (
        <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
          {/* Form header */}
          <div className="px-5 py-4 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-sage-50 flex items-center justify-center">
                <FileText className="w-[18px] h-[18px] text-forest" strokeWidth={1.75} />
              </div>
              <div className="flex-1">
                <h2 className="text-[0.9375rem] font-medium text-ink">{template.name as string}</h2>
                <p className="text-[0.75rem] text-ink-tertiary">{template.name_hi as string} · Demo template</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-forest rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[0.6875rem] text-ink-faint font-medium whitespace-nowrap">
                {filledCount} of {requiredCount} fields
              </span>
            </div>
          </div>

          {/* Form fields */}
          <div className="divide-y divide-border-subtle">
            {fields.map((field, idx) => {
              const isFilled = !!formData[field.id];
              const isCurrent = currentField === field.id;

              return (
                <div
                  key={field.id}
                  className={`px-5 py-3.5 flex items-center gap-3 transition-colors duration-250
                    ${isCurrent ? 'bg-sage-50' : ''}`}
                >
                  <div className="flex-shrink-0">
                    {isFilled ? (
                      <div className="w-5 h-5 rounded-full bg-status-success flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-border flex items-center justify-center">
                        <span className="text-[0.625rem] text-ink-faint font-medium">{idx + 1}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[0.875rem] font-medium text-ink">{field.label}</span>
                      <span className="text-[0.75rem] text-ink-faint">{field.label_hi}</span>
                      {field.required && <span className="text-terra text-[0.6875rem]">*</span>}
                    </div>
                    {isFilled && (
                      <p className="text-[0.8125rem] text-forest mt-0.5">{formData[field.id]}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Save button */}
          {filledCount >= requiredCount && requiredCount > 0 && (
            <div className="px-5 py-4 border-t border-border-subtle">
              <button
                className="w-full flex items-center justify-center gap-2 bg-forest text-white py-3 rounded-lg
                  font-medium text-[0.875rem] hover:bg-forest-hover transition-colors duration-250"
                onClick={() => speak('Form save ho gaya hai.')}
              >
                <Download className="w-4 h-4" strokeWidth={2} />
                Save completed form
              </button>
            </div>
          )}
        </div>
      )}

      {/* Voice interaction */}
      <div className="bg-surface rounded-xl border border-border-subtle p-6 space-y-4">
        <p className="text-support text-ink-tertiary text-center">
          Say "Pension ka form bharna hai" to start filling
        </p>
        <Waveform />
        <div className="flex justify-center py-1">
          <MicButton onClick={toggleListening} size="compact" />
        </div>
        <VoiceStatus />
      </div>

      <ConversationHistory />
    </div>
  );
}
