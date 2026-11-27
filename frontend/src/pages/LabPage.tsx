import { useState, useRef } from 'react';
import { AudioCapture } from '../audio/capture';
import { api } from '../services/api';
import { FlaskConical, Mic, MicOff, Loader2, ChevronDown } from 'lucide-react';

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
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center gap-2">
        <FlaskConical className="w-5 h-5 text-swayam-500" />
        <h2 className="text-xl font-bold text-swayam-700">
          Speech Comparison Lab <span className="text-sm text-swayam-400">तुलना</span>
        </h2>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-4">
        <p className="text-sm text-gray-600">
          Record a voice command and compare how fixed-timeout vs. adaptive endpointing handles it.
          Try: "Mummy ko... <span className="text-amber-600">[4-second pause]</span> ...message bhejo ki main saat baje ghar aaunga."
        </p>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs text-gray-500 block mb-1">Baseline Silence Threshold</label>
            <div className="flex items-center gap-2">
              {[1000, 2000, 4000].map((ms) => (
                <button
                  key={ms}
                  onClick={() => setBaselineMs(ms)}
                  className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                    baselineMs === ms
                      ? 'bg-swayam-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {ms / 1000}s
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={recording ? stopAndCompare : startRecording}
            disabled={processing}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
              processing
                ? 'bg-gray-300 cursor-wait'
                : recording
                  ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                  : 'bg-swayam-500 hover:bg-swayam-600 text-white'
            }`}
            aria-label={recording ? 'Stop recording and compare' : 'Start recording'}
          >
            {processing ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : recording ? (
              <MicOff className="w-6 h-6" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </button>
        </div>

        {recording && (
          <p className="text-center text-sm text-red-500 animate-pulse">
            Recording... Click to stop and compare
          </p>
        )}
      </div>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-50 rounded-xl p-4 border border-red-100">
              <h4 className="text-sm font-bold text-red-700 mb-2">
                Mode A: Fixed ({baselineMs / 1000}s)
              </h4>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-red-400">Endpoint at:</span>
                  <span className="ml-1 font-mono font-bold text-red-700">
                    {(result.baseline_endpoint_ms / 1000).toFixed(1)}s
                  </span>
                </div>
                <div>
                  <span className="text-red-400">Transcript:</span>
                  <p className="mt-0.5 text-red-800 bg-red-100 rounded p-2 font-medium">
                    {result.baseline_transcript || '(empty)'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-red-400">Complete:</span>
                  <span className={result.baseline_complete ? 'text-green-600' : 'text-red-600'}>
                    {result.baseline_complete ? '✓ Yes' : '✗ No'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-xl p-4 border border-green-100">
              <h4 className="text-sm font-bold text-green-700 mb-2">
                Mode B: Adaptive
              </h4>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-green-400">Endpoint at:</span>
                  <span className="ml-1 font-mono font-bold text-green-700">
                    {(result.adaptive_endpoint_ms / 1000).toFixed(1)}s
                  </span>
                </div>
                <div>
                  <span className="text-green-400">Transcript:</span>
                  <p className="mt-0.5 text-green-800 bg-green-100 rounded p-2 font-medium">
                    {result.adaptive_transcript || '(empty)'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-green-400">Complete:</span>
                  <span className={result.adaptive_complete ? 'text-green-600' : 'text-red-600'}>
                    {result.adaptive_complete ? '✓ Yes' : '✗ No'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 text-xs space-y-2">
            <h4 className="font-medium text-sm text-gray-700">Comparison Summary</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <span className="text-gray-400">Audio Duration</span>
              <span className="font-mono">{(result.audio_duration_ms / 1000).toFixed(1)}s</span>
              <span className="text-gray-400">Baseline Captured</span>
              <span className="font-mono">{(result.baseline_endpoint_ms / 1000).toFixed(1)}s</span>
              <span className="text-gray-400">Adaptive Captured</span>
              <span className="font-mono">{(result.adaptive_endpoint_ms / 1000).toFixed(1)}s</span>
              <span className="text-gray-400">Extra Listening</span>
              <span className="font-mono text-swayam-600">
                +{((result.adaptive_endpoint_ms - result.baseline_endpoint_ms) / 1000).toFixed(1)}s
              </span>
              <span className="text-gray-400">Processing Time</span>
              <span className="font-mono">{(result.processing_latency_ms / 1000).toFixed(1)}s</span>
            </div>

            {!result.baseline_complete && result.adaptive_complete && (
              <div className="mt-2 p-2 bg-green-50 rounded-lg text-green-700 text-xs">
                Adaptive mode captured the complete utterance while fixed mode missed it.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
