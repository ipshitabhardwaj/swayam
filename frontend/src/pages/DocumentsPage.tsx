import { useEffect, useState } from 'react';
import { MicButton } from '../components/MicButton';
import { Waveform } from '../components/Waveform';
import { VoiceStatus } from '../components/VoiceStatus';
import { ConversationHistory } from '../components/ConversationHistory';
import { useVoiceSession } from '../hooks/useVoiceSession';
import { api } from '../services/api';
import { FileSearch, Zap, Calendar, IndianRupee, Gauge } from 'lucide-react';

export function DocumentsPage() {
  const { toggleListening, speak } = useVoiceSession();
  const [bill, setBill] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api.getSampleBill().then(setBill).catch(console.error);
    speak('Aapka sample electricity bill yahan hai. Puchiye kuch bhi — kitne rupaye hain, due date kya hai, ya units kitni hain.');
  }, []);

  const data = bill?.structured_data as Record<string, unknown> | undefined;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <h2 className="text-xl font-bold text-swayam-700">
        Documents <span className="text-sm text-swayam-400">दस्तावेज़</span>
      </h2>

      {data && (
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-4">
            <FileSearch className="w-5 h-5 text-purple-500" />
            <div>
              <h3 className="font-medium text-sm">Electricity Bill</h3>
              <p className="text-xs text-gray-400">{data.billing_period as string} · Sample</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-50 rounded-lg p-3">
              <IndianRupee className="w-4 h-4 text-red-500 mb-1" />
              <p className="text-xs text-red-400">Amount Due</p>
              <p className="text-lg font-bold text-red-600">₹{data.amount_payable as number}</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-3">
              <Calendar className="w-4 h-4 text-amber-500 mb-1" />
              <p className="text-xs text-amber-400">Due Date</p>
              <p className="text-sm font-bold text-amber-600">{data.due_date as string}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-3">
              <Zap className="w-4 h-4 text-blue-500 mb-1" />
              <p className="text-xs text-blue-400">Units Used</p>
              <p className="text-lg font-bold text-blue-600">{data.units_consumed as number}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <Gauge className="w-4 h-4 text-green-500 mb-1" />
              <p className="text-xs text-green-400">Rate</p>
              <p className="text-sm font-bold text-green-600">₹{data.rate_per_unit as number}/unit</p>
            </div>
          </div>

          <div className="mt-3 text-xs text-gray-500 space-y-1">
            <p>Consumer: {data.consumer_name as string} ({data.consumer_number as string})</p>
            <p>Address: {data.address as string}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <p className="text-center text-sm text-gray-500">
          Puchiye: "Mera bill kitna hai?" ya "Due date kya hai?"
        </p>
        <Waveform />
        <div className="flex justify-center">
          <MicButton onClick={toggleListening} />
        </div>
        <VoiceStatus />
      </div>

      <ConversationHistory />
    </div>
  );
}
