import { useVoiceStore } from '../stores/voiceStore';

export function Waveform() {
  const waveformData = useVoiceStore((s) => s.waveformData);
  const isListening = useVoiceStore((s) => s.isListening);

  if (!isListening || waveformData.length === 0) {
    return (
      <div className="h-16 flex items-center justify-center" aria-hidden="true">
        <div className="flex gap-1 items-end">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="w-1 bg-swayam-200 rounded-full transition-all duration-300"
              style={{ height: '4px' }}
            />
          ))}
        </div>
      </div>
    );
  }

  const step = Math.max(1, Math.floor(waveformData.length / 48));
  const bars: number[] = [];
  for (let i = 0; i < waveformData.length; i += step) {
    const val = Math.abs((waveformData[i] - 128) / 128);
    bars.push(val);
    if (bars.length >= 48) break;
  }

  return (
    <div
      className="h-16 flex items-center justify-center gap-0.5"
      role="img"
      aria-label="Audio waveform visualization"
    >
      {bars.map((val, i) => (
        <div
          key={i}
          className="w-1 bg-swayam-500 rounded-full transition-all duration-75"
          style={{ height: `${Math.max(4, val * 56)}px` }}
        />
      ))}
    </div>
  );
}
