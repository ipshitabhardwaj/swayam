import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useProfileStore } from '../stores/profileStore';
import { Volume2, Eye, Globe, Trash2, Save, Check, Mic } from 'lucide-react';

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
    <div className="max-w-2xl mx-auto px-gutter py-8 space-y-6">
      <div>
        <h1 className="font-editorial text-title text-forest">Settings</h1>
        <p className="text-support text-ink-tertiary mt-0.5">सेटिंग · Personalise how Swayam works for you</p>
      </div>

      <div className="space-y-5">
        {/* Language */}
        <SettingsSection icon={Globe} title="Language" subtitle="भाषा">
          <p className="text-support text-ink-tertiary mb-3">Which language would you like to use?</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              { value: 'hi', label: 'हिंदी', sub: 'Hindi' },
              { value: 'en', label: 'English', sub: 'अंग्रेज़ी' },
              { value: 'hi-en', label: 'Hinglish', sub: 'दोनों' },
            ] as const).map((lang) => (
              <button
                key={lang.value}
                onClick={() => updateProfile({ preferred_language: lang.value, response_language: lang.value })}
                className={`py-2.5 rounded-lg transition-all duration-250 text-center
                  ${profile.preferred_language === lang.value
                    ? 'bg-forest text-white'
                    : 'bg-sage-50 text-ink-secondary hover:bg-sage-100'
                  }`}
              >
                <span className="text-[0.875rem] font-medium block">{lang.label}</span>
                <span className={`text-[0.6875rem] block ${profile.preferred_language === lang.value ? 'text-white/70' : 'text-ink-faint'}`}>
                  {lang.sub}
                </span>
              </button>
            ))}
          </div>
        </SettingsSection>

        {/* How Swayam listens */}
        <SettingsSection icon={Mic} title="How Swayam listens" subtitle="सुनने का तरीका">
          <div className="space-y-5">
            <SettingsRange
              label="How much time between words?"
              description="Longer pauses mean Swayam waits more before responding"
              value={profile.pause_tolerance_ms}
              min={2000}
              max={8000}
              step={500}
              format={(v) => `${(v / 1000).toFixed(1)}s`}
              onChange={(v) => updateProfile({ pause_tolerance_ms: v })}
            />
            <div className="flex items-center gap-2 text-support">
              {profile.calibrated ? (
                <>
                  <Check className="w-3.5 h-3.5 text-status-success" strokeWidth={2.5} />
                  <span className="text-status-success">Calibrated to your speech pattern</span>
                </>
              ) : (
                <span className="text-ink-faint">Use voice on the home page to calibrate automatically</span>
              )}
            </div>
          </div>
        </SettingsSection>

        {/* How Swayam speaks */}
        <SettingsSection icon={Volume2} title="How Swayam speaks" subtitle="बोलने का तरीका">
          <div className="space-y-5">
            <SettingsRange
              label="Speaking speed"
              description="How fast should Swayam speak?"
              value={profile.response_speed}
              min={0.5}
              max={1.5}
              step={0.1}
              format={(v) => `${v.toFixed(1)}x`}
              onChange={(v) => updateProfile({ response_speed: v })}
            />
            <SettingsRange
              label="Volume"
              description="How loud should Swayam speak?"
              value={profile.response_volume}
              min={0.2}
              max={1.0}
              step={0.1}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => updateProfile({ response_volume: v })}
            />
          </div>
        </SettingsSection>

        {/* Display */}
        <SettingsSection icon={Eye} title="Display" subtitle="दिखावट">
          <div className="space-y-4">
            <div>
              <p className="text-[0.8125rem] text-ink mb-2">Text size</p>
              <div className="flex gap-2">
                {[
                  { value: 'small', label: 'Small', labelClass: 'text-[0.75rem]' },
                  { value: 'medium', label: 'Medium', labelClass: 'text-[0.875rem]' },
                  { value: 'large', label: 'Large', labelClass: 'text-[1rem]' },
                ].map((s) => (
                  <button
                    key={s.value}
                    onClick={() => updateProfile({ text_size: s.value })}
                    className={`flex-1 py-2 rounded-lg transition-all duration-250 ${s.labelClass}
                      ${profile.text_size === s.value
                        ? 'bg-forest text-white font-medium'
                        : 'bg-sage-50 text-ink-secondary hover:bg-sage-100'
                      }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <SettingsToggle
              label="High contrast"
              description="Increase colour contrast for better visibility"
              value={profile.high_contrast}
              onChange={(v) => updateProfile({ high_contrast: v })}
            />
            <SettingsToggle
              label="Reduced motion"
              description="Minimise animations and transitions"
              value={profile.reduced_motion}
              onChange={(v) => updateProfile({ reduced_motion: v })}
            />
          </div>
        </SettingsSection>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex-1 flex items-center justify-center gap-2 bg-forest text-white py-3 rounded-lg
            font-medium text-[0.875rem] hover:bg-forest-hover transition-colors duration-250 disabled:opacity-50"
        >
          {saved ? (
            <><Check className="w-4 h-4" strokeWidth={2.5} /> Saved</>
          ) : (
            <><Save className="w-4 h-4" strokeWidth={2} /> {saving ? 'Saving…' : 'Save settings'}</>
          )}
        </button>
        <button
          onClick={handleDelete}
          className="flex items-center justify-center gap-2 text-status-error bg-status-error-light
            px-5 py-3 rounded-lg hover:bg-red-100 transition-colors duration-250 text-[0.875rem]"
          aria-label="Delete profile"
        >
          <Trash2 className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

function SettingsSection({ icon: Icon, title, subtitle, children }: {
  icon: typeof Volume2; title: string; subtitle: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-surface rounded-xl border border-border-subtle p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-7 h-7 rounded bg-sage-50 flex items-center justify-center">
          <Icon className="w-3.5 h-3.5 text-forest" strokeWidth={2} />
        </div>
        <div>
          <h3 className="text-[0.875rem] font-medium text-ink leading-tight">{title}</h3>
          <p className="text-[0.6875rem] text-ink-faint leading-tight">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function SettingsRange({ label, description, value, min, max, step, format, onChange }: {
  label: string; description: string; value: number;
  min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-[0.8125rem] text-ink">{label}</span>
        <span className="text-[0.875rem] font-semibold text-forest font-mono">{format(value)}</span>
      </div>
      <p className="text-[0.75rem] text-ink-faint mb-2">{description}</p>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
        aria-label={label}
      />
    </div>
  );
}

function SettingsToggle({ label, description, value, onChange }: {
  label: string; description: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-[0.8125rem] text-ink">{label}</p>
        <p className="text-[0.75rem] text-ink-faint">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`flex-shrink-0 w-11 h-6 rounded-full transition-colors duration-250 relative
          ${value ? 'bg-forest' : 'bg-border-strong'}`}
      >
        <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-250
          ${value ? 'translate-x-5' : ''}`}
        />
      </button>
    </div>
  );
}
