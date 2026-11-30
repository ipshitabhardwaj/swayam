import { Send, FileText, Search, AlertCircle, Check, X } from 'lucide-react';
import { useVoiceStore } from '../stores/voiceStore';

export function ActionPreview() {
  const action = useVoiceStore((s) => s.currentAction);

  if (!action) return null;

  const params = (action.parameters || action) as Record<string, unknown>;

  const statusStyles: Record<string, string> = {
    pending_confirmation: 'bg-status-warning-light text-status-warning',
    completed: 'bg-status-success-light text-status-success',
    cancelled: 'bg-sage-50 text-ink-tertiary',
    confirmed: 'bg-status-info-light text-status-info',
    executing: 'bg-status-info-light text-status-info',
  };

  const iconMap: Record<string, typeof Send> = {
    send_message: Send,
    update_message: Send,
    fill_form: FileText,
    read_document: Search,
    query_document: Search,
  };

  const actionType = action.action_type || (action as any).type || 'unknown';
  const actionStatus = action.status || (action as any).status || 'confirmed';

  const Icon = iconMap[actionType] || AlertCircle;
  const statusClass = statusStyles[actionStatus] || 'bg-sage-50 text-ink-secondary';

  const friendlyType = (actionType || 'Action')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c: string) => c.toUpperCase());

  return (
    <div
      className="bg-surface rounded-lg border border-border p-4 animate-slide-up"
      role="region"
      aria-label="Action preview"
    >
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-7 h-7 rounded bg-sage-50 flex items-center justify-center">
          <Icon className="w-3.5 h-3.5 text-forest" strokeWidth={2} />
        </div>
        <span className="text-support font-medium text-ink">{friendlyType}</span>
        <span className={`ml-auto text-[0.6875rem] font-medium px-2 py-0.5 rounded ${statusClass}`}>
          {(actionStatus || '').replace(/_/g, ' ')}
        </span>
      </div>

      {actionType === 'send_message' && (
        <div className="space-y-2">
          <div className="flex gap-2 text-[0.875rem]">
            <span className="text-ink-tertiary w-16 flex-shrink-0">To</span>
            <span className="font-medium text-ink">
              {(params.recipient_name as string) || <span className="text-ink-faint italic">Not specified</span>}
            </span>
          </div>
          <div className="flex gap-2 text-[0.875rem]">
            <span className="text-ink-tertiary w-16 flex-shrink-0">Message</span>
            <span className="text-ink">
              {(params.message_content as string) || <span className="text-ink-faint italic">Not specified</span>}
            </span>
          </div>
        </div>
      )}

      {action.missing_fields && action.missing_fields.length > 0 && (
        <div className="mt-3 flex items-start gap-2 text-[0.8125rem] text-status-warning bg-status-warning-light rounded-md px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" strokeWidth={2} />
          <span>Need: {action.missing_fields.join(', ')}</span>
        </div>
      )}

      {actionStatus === 'pending_confirmation' && (
        <div className="mt-3 pt-3 border-t border-border-subtle flex items-center gap-2 text-support text-ink-secondary">
          <Check className="w-3.5 h-3.5 text-status-success" strokeWidth={2} />
          <span>Say <strong>"haan"</strong> to confirm or <strong>"nahi"</strong> to cancel</span>
        </div>
      )}
    </div>
  );
}
