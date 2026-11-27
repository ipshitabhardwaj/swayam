import { useVoiceStore } from '../stores/voiceStore';

export function Waveform() {
  const waveformData = useVoiceStore((s) => s.waveformData);
  const isListening = useVoiceStore((s) => s.isListening);

  const barCount = 32;

  if (!isListening || waveformData.length === 0) {
    return (
      <div className="h-6 flex items-center justify-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="w-[2px] rounded-full bg-border-subtle transition-all duration-300"
            style={{ height: '2px' }}
          />
        ))}
      </div>
    );
  }

  const step = Math.max(1, Math.floor(waveformData.length / barCount));
  const bars: number[] = [];
  for (let i = 0; i < waveformData.length; i += step) {
    const val = Math.abs((waveformData[i] - 128) / 128);
    bars.push(val);
    if (bars.length >= barCount) break;
  }

  return (
    <div
      className="h-12 flex items-center justify-center gap-[3px]"
      role="img"
      aria-label="Audio waveform visualization"
    >
      {bars.map((val, i) => (
        <div
          key={i}
          className="w-[2px] rounded-full transition-all duration-75"
          style={{
            height: `${Math.max(3, val * 44)}px`,
            backgroundColor: val > 0.3 ? 'var(--color-forest)' : 'var(--color-sage, #DCE8D8)',
            opacity: 0.5 + val * 0.5,
          }}
        />
      ))}
    </div>
  );
}
