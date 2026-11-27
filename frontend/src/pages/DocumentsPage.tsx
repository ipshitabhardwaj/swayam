import { useEffect, useState } from 'react';
import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { api } from '../services/api';
import { FileSearch, Zap, Calendar, IndianRupee, User, MapPin } from 'lucide-react';

export function DocumentsPage() {
  const { toggleListening, speak } = useVoiceSession();
  const [bill, setBill] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api.getSampleBill().then(setBill).catch(console.error);
    speak('Aapka sample electricity bill yahan hai. Puchiye kuch bhi — kitne rupaye hain, due date kya hai, ya units kitni hain.');
  }, []);

  const data = bill?.structured_data as Record<string, unknown> | undefined;

  return (
    <div className="max-w-2xl mx-auto px-gutter py-8 space-y-6">
      <div>
        <h1 className="font-editorial text-title text-forest">Documents</h1>
        <p className="text-support text-ink-tertiary mt-0.5">दस्तावेज़ · Ask questions about your documents</p>
      </div>

      {data && (
        <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
          {/* Bill header — styled like a real document */}
          <div className="px-5 py-4 border-b border-border-subtle bg-sage-50/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-forest/10 flex items-center justify-center">
                  <Zap className="w-[18px] h-[18px] text-forest" strokeWidth={1.75} />
                </div>
                <div>
                  <h2 className="text-[0.9375rem] font-medium text-ink">Electricity Bill</h2>
                  <p className="text-[0.75rem] text-ink-tertiary">{data.billing_period as string} · Sample document</p>
                </div>
              </div>
            </div>
          </div>

          {/* Key figures */}
          <div className="grid grid-cols-2 divide-x divide-border-subtle border-b border-border-subtle">
            <div className="px-5 py-4">
              <p className="text-label text-ink-faint uppercase">Amount Due</p>
              <p className="text-metric text-terra mt-1 font-serif font-editorial">₹{data.amount_payable as number}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-label text-ink-faint uppercase">Due Date</p>
              <p className="text-[1.125rem] font-semibold text-ink mt-1">{data.due_date as string}</p>
            </div>
          </div>

          {/* Details grid */}
          <div className="px-5 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-ink-faint" strokeWidth={1.75} />
                <div>
                  <p className="text-[0.6875rem] text-ink-faint">Units consumed</p>
                  <p className="text-[0.9375rem] font-medium text-ink">{data.units_consumed as number} kWh</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <IndianRupee className="w-4 h-4 text-ink-faint" strokeWidth={1.75} />
                <div>
                  <p className="text-[0.6875rem] text-ink-faint">Rate per unit</p>
                  <p className="text-[0.9375rem] font-medium text-ink">₹{data.rate_per_unit as number}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border-subtle space-y-2">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-ink-faint mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-[0.6875rem] text-ink-faint">Consumer</p>
                  <p className="text-[0.8125rem] text-ink">{data.consumer_name as string} · {data.consumer_number as string}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-ink-faint mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-[0.6875rem] text-ink-faint">Address</p>
                  <p className="text-[0.8125rem] text-ink">{data.address as string}</p>
                </div>
              </div>
            </div>
          </div>

          {(data.late_fee_per_month as number) > 0 && (
            <div className="px-5 py-3 border-t border-border-subtle bg-status-warning-light/40">
              <p className="text-[0.75rem] text-status-warning">
                Late fee: ₹{String(data.late_fee_per_month)}/month after due date
              </p>
            </div>
          )}
        </div>
      )}

      {/* Voice query area */}
      <div className="bg-surface rounded-xl border border-border-subtle p-6 space-y-4">
        <p className="text-support text-ink-tertiary text-center">
          Ask anything — "Mera bill kitna hai?" or "Due date kya hai?"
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
