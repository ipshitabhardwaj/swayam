import { Send, FileText, Search, AlertCircle } from 'lucide-react';
import { useVoiceStore } from '../stores/voiceStore';

export function ActionPreview() {
  const action = useVoiceStore((s) => s.currentAction);

  if (!action) return null;

  const params = action.parameters as Record<string, unknown>;

  return (
    <div
      className="bg-white rounded-xl border border-swayam-200 p-4 shadow-sm"
      role="region"
      aria-label="Action preview"
    >
      <div className="flex items-center gap-2 mb-3">
        {action.action_type === 'send_message' ? (
          <Send className="w-4 h-4 text-swayam-500" />
        ) : action.action_type === 'fill_form' ? (
          <FileText className="w-4 h-4 text-swayam-500" />
        ) : action.action_type === 'read_document' || action.action_type === 'query_document' ? (
          <Search className="w-4 h-4 text-swayam-500" />
        ) : (
          <AlertCircle className="w-4 h-4 text-swayam-500" />
        )}
        <span className="text-sm font-medium text-swayam-700">
          {action.action_type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
        </span>
        <span
          className={`ml-auto text-xs px-2 py-0.5 rounded-full ${
            action.status === 'pending_confirmation'
              ? 'bg-orange-100 text-orange-700'
              : action.status === 'completed'
                ? 'bg-green-100 text-green-700'
                : action.status === 'cancelled'
                  ? 'bg-gray-100 text-gray-700'
                  : 'bg-blue-100 text-blue-700'
          }`}
        >
          {action.status.replace(/_/g, ' ')}
        </span>
      </div>

      {action.action_type === 'send_message' && (
        <div className="space-y-2 text-sm">
          <div className="flex gap-2">
            <span className="text-gray-500 w-20">To:</span>
            <span className="font-medium">
              {(params.recipient_name as string) || '—'}
            </span>
          </div>
          <div className="flex gap-2">
            <span className="text-gray-500 w-20">Message:</span>
            <span>{(params.message_content as string) || '—'}</span>
          </div>
        </div>
      )}

      {action.missing_fields.length > 0 && (
        <div className="mt-2 text-xs text-amber-600">
          Missing: {action.missing_fields.join(', ')}
        </div>
      )}

      <div className="mt-2 text-xs text-gray-400">
        v{action.version} · {action.original_transcript.slice(0, 50)}
        {action.original_transcript.length > 50 ? '...' : ''}
      </div>
    </div>
  );
}
