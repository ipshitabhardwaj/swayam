import { useState, useRef } from 'react';
import { AudioCapture } from '../audio/capture';
import { api } from '../services/api';
import { FlaskConical, Mic, MicOff, Loader2, Clock, Check, X, BarChart3 } from 'lucide-react';

interface CompResult {
  audio_duration_ms: number;
  baseline_endpoint_ms: number;
  adaptive_endpoint_ms: number;
  baseline_transcript: string;
  adaptive_transcript: string;
  baseline_complete: boolean;
  adaptive_complete: boolean;
  processing_latency_ms: number;
  baseline_config: Record<string, unknown>;
  adaptive_config: Record<string, unknown>;
}

export function LabPage() {
  const [recording, setRecording] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<CompResult | null>(null);
  const [baselineMs, setBaselineMs] = useState(2000);
  const captureRef = useRef<AudioCapture | null>(null);

  const startRecording = async () => {
    captureRef.current = new AudioCapture();
    const ok = await captureRef.current.start();
    if (ok) setRecording(true);
  };

  const stopAndCompare = async () => {
    if (!captureRef.current) return;
    const blob = captureRef.current.stop();
    setRecording(false);
    if (!blob) return;

    setProcessing(true);
    try {
      const res = await api.compare(blob, baselineMs);
      setResult(res as unknown as CompResult);
    } catch (err) {
      console.error('Comparison failed:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-gutter py-8 space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <FlaskConical className="w-5 h-5 text-forest" strokeWidth={1.75} />
          <h1 className="font-editorial text-title text-forest">Speech Lab</h1>
        </div>
        <p className="text-support text-ink-tertiary mt-1 max-w-lg">
          Record a voice command with a natural pause in the middle.
          See how fixed-timeout cuts you off while adaptive listening waits.
        </p>
      </div>

      {/* Recording controls */}
      <div className="bg-surface rounded-xl border border-border-subtle p-5 space-y-5">
        <div>
          <p className="text-label text-ink-faint uppercase mb-2">Baseline silence threshold</p>
          <div className="flex gap-2">
            {[1000, 2000, 4000].map((ms) => (
              <button
                key={ms}
                onClick={() => setBaselineMs(ms)}
                className={`text-support font-medium px-4 py-2 rounded-lg transition-all duration-250
                  ${baselineMs === ms
                    ? 'bg-forest text-white'
                    : 'bg-sage-50 text-ink-secondary hover:bg-sage-100'
                  }`}
              >
                {ms / 1000}s
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 py-2">
          <button
            onClick={recording ? stopAndCompare : startRecording}
            disabled={processing}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-250
              ${processing
                ? 'bg-sage-200 cursor-wait'
                : recording
                  ? 'bg-status-error text-white shadow-mic-active'
                  : 'bg-forest hover:bg-forest-hover text-white shadow-mic'
              }`}
            aria-label={recording ? 'Stop recording and compare' : 'Start recording'}
          >
            {processing ? (
              <Loader2 className="w-6 h-6 animate-spin" strokeWidth={2} />
            ) : recording ? (
              <MicOff className="w-6 h-6" strokeWidth={2} />
            ) : (
              <Mic className="w-6 h-6" strokeWidth={2} />
            )}
          </button>

          <p className={`text-support transition-colors ${recording ? 'text-status-error' : 'text-ink-tertiary'}`}>
            {processing
              ? 'Comparing both modes…'
              : recording
                ? 'Recording — tap to stop and compare'
                : 'Tap to start recording'
            }
          </p>
        </div>

        <div className="bg-sage-50 rounded-lg px-4 py-3">
          <p className="text-[0.8125rem] text-ink-secondary">
            Try saying: "Mummy ko… <span className="text-terra font-medium">[pause 4 seconds]</span> …message bhejo ki main saat baje ghar aaunga"
          </p>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-slide-up">
          {/* Timeline bar */}
          <div className="bg-surface rounded-xl border border-border-subtle p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-forest" strokeWidth={2} />
              <h3 className="text-[0.875rem] font-medium text-ink">Timeline</h3>
            </div>
            <div className="space-y-3">
              {/* Audio duration bar */}
              <div className="relative h-6 bg-sage-50 rounded overflow-hidden">
                <div className="absolute inset-0 flex items-center px-2">
                  <span className="text-[0.625rem] text-ink-faint font-medium">Full audio: {(result.audio_duration_ms / 1000).toFixed(1)}s</span>
                </div>
              </div>
              {/* Baseline endpoint */}
              <div className="relative h-6 rounded overflow-hidden" style={{ backgroundColor: 'rgba(193, 64, 61, 0.08)' }}>
                <div
                  className="h-full rounded"
                  style={{
                    width: `${(result.baseline_endpoint_ms / result.audio_duration_ms) * 100}%`,
                    backgroundColor: 'rgba(193, 64, 61, 0.2)',
                  }}
                />
                <div className="absolute inset-0 flex items-center px-2">
                  <span className="text-[0.625rem] text-status-error font-medium">
                    Fixed: stopped at {(result.baseline_endpoint_ms / 1000).toFixed(1)}s
                  </span>
                </div>
              </div>
              {/* Adaptive endpoint */}
              <div className="relative h-6 rounded overflow-hidden" style={{ backgroundColor: 'rgba(45, 122, 79, 0.08)' }}>
                <div
                  className="h-full rounded"
                  style={{
                    width: `${(result.adaptive_endpoint_ms / result.audio_duration_ms) * 100}%`,
                    backgroundColor: 'rgba(45, 122, 79, 0.2)',
                  }}
                />
                <div className="absolute inset-0 flex items-center px-2">
                  <span className="text-[0.625rem] text-status-success font-medium">
                    Adaptive: listened until {(result.adaptive_endpoint_ms / 1000).toFixed(1)}s
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Side by side comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Fixed mode */}
            <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
              <div className="px-4 py-3 border-b border-border-subtle" style={{ backgroundColor: 'rgba(193, 64, 61, 0.05)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-status-error" />
                  <h4 className="text-support font-medium text-ink">Fixed ({baselineMs / 1000}s threshold)</h4>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <p className="text-[0.6875rem] text-ink-faint mb-1">Captured audio</p>
                  <p className="text-[1.125rem] font-semibold text-ink font-mono">{(result.baseline_endpoint_ms / 1000).toFixed(1)}s</p>
                </div>
                <div>
                  <p className="text-[0.6875rem] text-ink-faint mb-1">Transcript</p>
                  <p className="text-[0.8125rem] text-ink bg-sage-50 rounded-md px-3 py-2">
                    {result.baseline_transcript || <span className="text-ink-faint italic">Empty</span>}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[0.6875rem] text-ink-faint">Complete utterance:</p>
                  {result.baseline_complete ? (
                    <span className="flex items-center gap-1 text-[0.6875rem] text-status-success font-medium">
                      <Check className="w-3 h-3" strokeWidth={3} /> Yes
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[0.6875rem] text-status-error font-medium">
                      <X className="w-3 h-3" strokeWidth={3} /> No
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Adaptive mode */}
            <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
              <div className="px-4 py-3 border-b border-border-subtle" style={{ backgroundColor: 'rgba(45, 122, 79, 0.05)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-status-success" />
                  <h4 className="text-support font-medium text-ink">Adaptive (profile-based)</h4>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <p className="text-[0.6875rem] text-ink-faint mb-1">Captured audio</p>
                  <p className="text-[1.125rem] font-semibold text-ink font-mono">{(result.adaptive_endpoint_ms / 1000).toFixed(1)}s</p>
                </div>
                <div>
                  <p className="text-[0.6875rem] text-ink-faint mb-1">Transcript</p>
                  <p className="text-[0.8125rem] text-ink bg-sage-50 rounded-md px-3 py-2">
                    {result.adaptive_transcript || <span className="text-ink-faint italic">Empty</span>}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[0.6875rem] text-ink-faint">Complete utterance:</p>
                  {result.adaptive_complete ? (
                    <span className="flex items-center gap-1 text-[0.6875rem] text-status-success font-medium">
                      <Check className="w-3 h-3" strokeWidth={3} /> Yes
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[0.6875rem] text-status-error font-medium">
                      <X className="w-3 h-3" strokeWidth={3} /> No
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Summary row */}
          <div className="bg-surface rounded-xl border border-border-subtle p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-[0.6875rem] text-ink-faint">Extra listening</p>
                <p className="text-[1rem] font-semibold text-status-success font-mono">
                  +{((result.adaptive_endpoint_ms - result.baseline_endpoint_ms) / 1000).toFixed(1)}s
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] text-ink-faint">Audio duration</p>
                <p className="text-[1rem] font-semibold text-ink font-mono">
                  {(result.audio_duration_ms / 1000).toFixed(1)}s
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] text-ink-faint">Processing time</p>
                <p className="text-[1rem] font-semibold text-ink font-mono">
                  {(result.processing_latency_ms / 1000).toFixed(1)}s
                </p>
              </div>
            </div>

            {!result.baseline_complete && result.adaptive_complete && (
              <div className="mt-3 p-3 bg-status-success-light rounded-lg text-[0.8125rem] text-status-success">
                Adaptive listening captured the complete utterance. Fixed-timeout missed the second part because it cut off during the natural pause.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!result && !recording && !processing && (
        <div className="bg-surface rounded-xl border border-border-subtle p-6 text-center space-y-2">
          <FlaskConical className="w-8 h-8 text-ink-faint mx-auto" strokeWidth={1.5} />
          <p className="text-body text-ink-secondary">No comparison yet</p>
          <p className="text-support text-ink-tertiary max-w-sm mx-auto">
            Record a voice command with a natural pause. The lab will show how both
            listening modes process the same audio.
          </p>
        </div>
      )}
    </div>
  );
}
