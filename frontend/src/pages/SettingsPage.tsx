import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useProfileStore } from '../stores/profileStore';
import { Settings, Volume2, Type, Eye, Zap, Globe, Trash2, Save } from 'lucide-react';

export function SettingsPage() {
  const { profile, updateProfile } = useProfileStore();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getProfile().then((p) => {
      useProfileStore.getState().setProfile(p as any);
    }).catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile(profile as unknown as Record<string, unknown>);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Delete your communication profile? This cannot be undone.')) {
      await api.deleteProfile();
      useProfileStore.getState().setProfile({
        id: '',
        preferred_language: 'hi-en',
        response_language: 'hi-en',
        speaking_pace: 'normal',
        pause_tolerance_ms: 4000,
        response_speed: 1.0,
        response_volume: 0.8,
        text_size: 'medium',
        high_contrast: false,
        reduced_motion: false,
        custom_vocabulary: [],
        calibrated: false,
      });
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <h2 className="text-xl font-bold text-swayam-700">
        Settings <span className="text-sm text-swayam-400">सेटिंग</span>
      </h2>

      <div className="space-y-4">
        <Section icon={Globe} title="Language / भाषा">
          <div className="grid grid-cols-3 gap-2">
            {(['hi', 'en', 'hi-en'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => updateProfile({ preferred_language: lang, response_language: lang })}
                className={`text-sm py-2 rounded-lg transition-colors ${
                  profile.preferred_language === lang
                    ? 'bg-swayam-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {lang === 'hi' ? 'हिंदी' : lang === 'en' ? 'English' : 'Hinglish'}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Volume2} title="Voice / आवाज़">
          <RangeInput
            label="Pause Tolerance"
            labelHi="रुकने की सहनशीलता"
            value={profile.pause_tolerance_ms}
            min={2000}
            max={8000}
            step={500}
            format={(v) => `${(v / 1000).toFixed(1)}s`}
            onChange={(v) => updateProfile({ pause_tolerance_ms: v })}
          />
          <RangeInput
            label="Response Speed"
            labelHi="जवाब की गति"
            value={profile.response_speed}
            min={0.5}
            max={1.5}
            step={0.1}
            format={(v) => `${v.toFixed(1)}x`}
            onChange={(v) => updateProfile({ response_speed: v })}
          />
          <RangeInput
            label="Volume"
            labelHi="आवाज़"
            value={profile.response_volume}
            min={0.2}
            max={1.0}
            step={0.1}
            format={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => updateProfile({ response_volume: v })}
          />
        </Section>

        <Section icon={Eye} title="Display / दिखावट">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Text Size / अक्षर का आकार</span>
              <div className="flex gap-1">
                {['small', 'medium', 'large'].map((s) => (
                  <button
                    key={s}
                    onClick={() => updateProfile({ text_size: s })}
                    className={`text-xs px-3 py-1 rounded-lg ${
                      profile.text_size === s
                        ? 'bg-swayam-500 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <Toggle
              label="High Contrast"
              labelHi="अधिक कंट्रास्ट"
              value={profile.high_contrast}
              onChange={(v) => updateProfile({ high_contrast: v })}
            />
            <Toggle
              label="Reduced Motion"
              labelHi="कम एनिमेशन"
              value={profile.reduced_motion}
              onChange={(v) => updateProfile({ reduced_motion: v })}
            />
          </div>
        </Section>

        <Section icon={Zap} title="Calibration / अंशांकन">
          <p className="text-sm text-gray-500">
            {profile.calibrated
              ? `Calibrated. Threshold: ${(profile.pause_tolerance_ms / 1000).toFixed(1)}s`
              : 'Not calibrated. Use voice workspace to calibrate.'}
          </p>
        </Section>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 bg-swayam-500 text-white py-3 rounded-xl font-medium hover:bg-swayam-600 transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Settings'}
        </button>
        <button
          onClick={handleDelete}
          className="flex items-center justify-center gap-2 text-red-500 bg-red-50 px-4 py-3 rounded-xl hover:bg-red-100 transition-colors"
          aria-label="Delete profile"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-swayam-500" />
        <h3 className="text-sm font-medium text-gray-700">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function RangeInput({ label, labelHi, value, min, max, step, format, onChange }: {
  label: string; labelHi: string; value: number;
  min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span>{label} <span className="text-xs text-gray-400">({labelHi})</span></span>
        <span className="font-mono text-swayam-600">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-swayam-500"
        aria-label={label}
      />
    </div>
  );
}

function Toggle({ label, labelHi, value, onChange }: {
  label: string; labelHi: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label} <span className="text-xs text-gray-400">({labelHi})</span></span>
      <button
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`w-10 h-6 rounded-full transition-colors ${value ? 'bg-swayam-500' : 'bg-gray-300'}`}
      >
        <span className={`block w-4 h-4 mx-1 rounded-full bg-white transition-transform ${value ? 'translate-x-4' : ''}`} />
      </button>
    </div>
  );
}
