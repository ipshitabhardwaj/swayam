const API_BASE = '/api';

let backendAlive = false;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
    signal: AbortSignal.timeout(3000),
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }
  backendAlive = true;
  return res.json();
}

async function tryOrMock<T>(fn: () => Promise<T>, mock: () => T): Promise<T> {
  try {
    return await fn();
  } catch {
    return mock();
  }
}

const MOCK_CONTACTS = [
  { id: '1', name: 'Mummy', phone: '+91-98765-43210', relationship: 'Mother' },
  { id: '2', name: 'Papa', phone: '+91-98765-43211', relationship: 'Father' },
  { id: '3', name: 'Priya Didi', phone: '+91-98765-43212', relationship: 'Sister' },
  { id: '4', name: 'Rahul Bhaiya', phone: '+91-98765-43213', relationship: 'Brother' },
  { id: '5', name: 'Dr. Sharma', phone: '+91-98765-43214', relationship: 'Doctor' },
];

const MOCK_BILL = {
  document_type: 'electricity_bill',
  structured_data: {
    provider: 'BSES Rajdhani',
    consumer_name: 'Ramesh Kumar',
    consumer_number: 'BR-2024-887432',
    billing_period: 'Oct 2024',
    units_consumed: 245,
    rate_per_unit: 6.5,
    amount_payable: 1592,
    due_date: '15 Nov 2024',
    address: '42, Lajpat Nagar II, New Delhi - 110024',
    late_fee_per_month: 50,
  },
};

const MOCK_FORM_TEMPLATE = {
  id: 'pension',
  name: 'Old Age Pension Application',
  name_hi: 'वृद्धावस्था पेंशन आवेदन',
  category: 'government',
  fields: [
    { id: 'full_name', label: 'Full Name', label_hi: 'पूरा नाम', type: 'text', required: true },
    { id: 'father_name', label: "Father's Name", label_hi: 'पिता का नाम', type: 'text', required: true },
    { id: 'age', label: 'Age', label_hi: 'आयु', type: 'number', required: true },
    { id: 'gender', label: 'Gender', label_hi: 'लिंग', type: 'select', required: true },
    { id: 'aadhaar', label: 'Aadhaar Number', label_hi: 'आधार नंबर', type: 'text', required: true },
    { id: 'address', label: 'Address', label_hi: 'पता', type: 'textarea', required: true },
    { id: 'bank_account', label: 'Bank Account', label_hi: 'बैंक खाता', type: 'text', required: true },
    { id: 'ifsc', label: 'IFSC Code', label_hi: 'IFSC कोड', type: 'text', required: true },
  ],
};

const MOCK_MESSAGES: Record<string, unknown>[] = [];

function has(t: string, ...keywords: string[]): boolean {
  return keywords.some((k) => t.includes(k));
}

function mockConversationResponse(transcript: string): Record<string, unknown> {
  const t = transcript.toLowerCase();

  // --- Greetings & small talk ---
  if (has(t, 'namaste', 'नमस्ते', 'नमस्कार', 'hello', 'हेलो') || t === 'hi' || t === 'हाय') {
    return {
      response_text: 'Namaste! Main Swayam hoon, aapki madad ke liye hazir. Boliye, kya karna hai?',
      state: 'idle',
    };
  }
  if (has(t, 'kaise ho', 'कैसे हो', 'how are you', 'kya haal', 'क्या हाल')) {
    return {
      response_text: 'Main bilkul theek hoon! Aapki seva mein hazir. Boliye kya karna hai?',
      state: 'idle',
    };
  }
  if (has(t, 'good morning', 'subah', 'सुबह', 'suprabhat', 'सुप्रभात')) {
    return {
      response_text: 'Suprabhat! Aaj main aapki kya madad kar sakta hoon?',
      state: 'idle',
    };
  }
  if (has(t, 'good night', 'shubh ratri', 'शुभ रात्रि', 'bye', 'alvida', 'अलविदा')) {
    return {
      response_text: 'Shubh ratri! Jab bhi zaroorat ho, main yahan hoon.',
      state: 'idle',
    };
  }

  // --- Navigation commands ---
  if (has(t, 'go to message', 'message wala', 'messaging', 'sandesh', 'संदेश', 'मैसेज')) {
    return {
      response_text: 'Messages page khol raha hoon. Aap yahan se message bhej sakte hain.',
      state: 'idle',
      navigate: '/messages',
    };
  }
  if (has(t, 'go to form', 'form wala', 'forms page', 'फॉर्म वाला')) {
    return {
      response_text: 'Forms page khol raha hoon. Yahan se form bhar sakte hain.',
      state: 'idle',
      navigate: '/forms',
    };
  }
  if (has(t, 'go to document', 'document wala', 'documents page', 'dastawez', 'दस्तावेज़', 'दस्तावेज')) {
    return {
      response_text: 'Documents page khol raha hoon. Aapka electricity bill yahan hai.',
      state: 'idle',
      navigate: '/documents',
    };
  }
  if (has(t, 'go home', 'home page', 'ghar', 'घर', 'wapas', 'वापस', 'होम')) {
    return {
      response_text: 'Home page par le ja raha hoon.',
      state: 'idle',
      navigate: '/',
    };
  }
  if (has(t, 'setting', 'seting', 'सेटिंग')) {
    return {
      response_text: 'Settings khol raha hoon. Yahan se aap language, speed, aur display badal sakte hain.',
      state: 'idle',
      navigate: '/settings',
    };
  }
  if (has(t, 'lab', 'compare', 'tulna', 'तुलना', 'लैब')) {
    return {
      response_text: 'Speech Lab khol raha hoon. Yahan aap fixed vs adaptive listening compare kar sakte hain.',
      state: 'idle',
      navigate: '/lab',
    };
  }

  // --- Bill / Document queries ---
  if (has(t, 'bill', 'बिल', 'kitna', 'कितना', 'bijli', 'बिजली', 'amount', 'rupay', 'रुपय', 'रुपए', 'पैसे', 'पैसा')) {
    return {
      response_text: 'Aapka bijli ka bill ₹1,592 hai. BSES Rajdhani se hai. Due date 15 November hai. 245 units consumed at ₹6.5 per unit.',
      state: 'idle',
      action: { type: 'show_info', label: 'Bill Details', data: { amount: 1592, due: '15 Nov 2024' } },
    };
  }
  if (has(t, 'due date', 'kab tak', 'कब तक', 'last date', 'deadline', 'आखिरी तारीख', 'तारीख')) {
    return {
      response_text: 'Aapke bill ki due date 15 November 2024 hai. Late fee ₹50 per month lagegi. Time pe pay karna behtar hai.',
      state: 'idle',
    };
  }
  if (has(t, 'unit', 'यूनिट', 'consumption', 'kitni bijli', 'कितनी बिजली', 'usage')) {
    return {
      response_text: 'Aapne is mahine 245 units bijli use ki hai. Rate ₹6.5 per unit hai, total ₹1,592.50.',
      state: 'idle',
    };
  }
  if (has(t, 'provider', 'company', 'कंपनी', 'bses', 'kis company', 'किस कंपनी')) {
    return {
      response_text: 'Aapka bill BSES Rajdhani Power Limited se hai. Consumer number BR-2024-887432 hai.',
      state: 'idle',
    };
  }
  if (has(t, 'late fee', 'penalty', 'jurmana', 'जुर्माना', 'der', 'देर', 'लेट')) {
    return {
      response_text: 'Late payment pe ₹50 per month ki penalty lagti hai. Due date 15 November hai, usse pehle pay kar dijiye.',
      state: 'idle',
    };
  }
  if (has(t, 'samjha', 'समझा', 'explain', 'samjhao', 'समझाओ', 'batao', 'बताओ', 'बताइए', 'समझाइए')) {
    return {
      response_text: 'Yeh aapka October 2024 ka bijli bill hai. 245 units use hui hain, rate ₹6.5 per unit hai, total ₹1,592. Due date 15 November hai.',
      state: 'idle',
    };
  }

  // --- Message sending ---
  if (has(t, 'message', 'भेज', 'भेजो', 'send', 'bolo ki', 'बोलो कि', 'bol do', 'बोल दो', 'मैसेज भेजो', 'संदेश')) {
    const contact = MOCK_CONTACTS.find((c) => t.includes(c.name.toLowerCase()));
    const name = contact?.name || (has(t, 'मम्मी', 'माँ', 'maa') ? 'Mummy' : has(t, 'पापा', 'पिताजी') ? 'Papa' : 'Mummy');
    const msgMatch = t.match(/(?:bhejo ki|भेजो कि|bolo ki|बोलो कि|bol do ki|बोल दो कि|send that|likhna hai|लिखना है)\s*(.+)/);
    const content = msgMatch ? msgMatch[1] : 'Main thodi der mein aa raha hoon';
    return {
      response_text: `${name} ko message bhej diya: "${content}"`,
      state: 'idle',
      action: {
        type: 'send_message',
        label: `Message to ${name}`,
        status: 'confirmed',
        parameters: { recipient_name: name, message_content: content },
      },
    };
  }
  if (has(t, 'call', 'phone', 'कॉल', 'फोन')) {
    const contact = MOCK_CONTACTS.find((c) => t.includes(c.name.toLowerCase()));
    const name = contact?.name || 'Mummy';
    return {
      response_text: `Abhi calling feature demo mein nahi hai, lekin ${name} ko message bhej sakte hain. Boliye kya likhna hai?`,
      state: 'idle',
    };
  }

  // --- Form filling ---
  if (has(t, 'pension', 'पेंशन', 'form', 'फॉर्म', 'bharna', 'भरना', 'भरो', 'भरिए')) {
    return {
      response_text: 'Pension form shuru karte hain. Pehle aapka poora naam bataiye.',
      state: 'idle',
      action: { type: 'fill_form', label: 'Pension Form', current_field: 'full_name' },
      navigate: '/forms',
    };
  }
  if (has(t, 'mera naam', 'मेरा नाम', 'my name', 'naam hai', 'नाम है')) {
    const nameMatch = t.match(/(?:naam|नाम|name)\s+(?:hai\s+|है\s+)?(.+?)(?:\s+(?:hai|है))?$/);
    const name = nameMatch ? nameMatch[1].replace(/^\s+|\s+$/g, '').replace(/\b\w/g, c => c.toUpperCase()) : 'Ramesh Kumar';
    return {
      response_text: `Naam likha: ${name}. Ab pita ka naam bataiye.`,
      state: 'idle',
      action: { type: 'fill_form', label: 'Name filled', current_field: 'father_name', filled: { full_name: name } },
    };
  }
  if (has(t, 'pita', 'पिता', 'father', 'papa ka naam', 'पापा का नाम', 'baap', 'बाप')) {
    const nameMatch = t.match(/(?:naam|नाम|name)\s+(?:hai\s+|है\s+)?(.+?)(?:\s+(?:hai|है))?$/);
    const name = nameMatch ? nameMatch[1].replace(/^\s+|\s+$/g, '').replace(/\b\w/g, c => c.toUpperCase()) : 'Suresh Kumar';
    return {
      response_text: `Pita ka naam: ${name}. Ab aapki umar bataiye.`,
      state: 'idle',
      action: { type: 'fill_form', label: 'Father name filled', current_field: 'age', filled: { father_name: name } },
    };
  }
  if (has(t, 'umar', 'उम्र', 'age', 'saal', 'साल', 'years old', 'आयु')) {
    const ageMatch = t.match(/(\d+)/);
    const age = ageMatch ? ageMatch[1] : '63';
    return {
      response_text: `Umar likhi: ${age} saal. Ab gender bataiye — purush ya mahila?`,
      state: 'idle',
      action: { type: 'fill_form', label: 'Age filled', current_field: 'gender', filled: { age } },
    };
  }
  if (has(t, 'purush', 'पुरुष', 'male', 'mahila', 'महिला', 'female', 'aadmi', 'आदमी', 'aurat', 'औरत')) {
    const gender = has(t, 'mahila', 'महिला', 'female', 'aurat', 'औरत') ? 'Female' : 'Male';
    return {
      response_text: `Gender: ${gender}. Ab Aadhaar number bataiye.`,
      state: 'idle',
      action: { type: 'fill_form', label: 'Gender filled', current_field: 'aadhaar', filled: { gender } },
    };
  }
  if (has(t, 'aadhaar', 'aadhar', 'आधार') || t.match(/\d{4}\s*\d{4}\s*\d{4}/)) {
    const numMatch = t.match(/(\d[\d\s]{10,13}\d)/);
    const num = numMatch ? numMatch[1].replace(/\s/g, '') : '123456789012';
    const formatted = num.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    return {
      response_text: `Aadhaar number: ${formatted}. Ab apna address bataiye.`,
      state: 'idle',
      action: { type: 'fill_form', label: 'Aadhaar filled', current_field: 'address', filled: { aadhaar: formatted } },
    };
  }
  if (has(t, 'bank', 'बैंक', 'account number', 'खाता', 'अकाउंट')) {
    const numMatch = t.match(/(\d{9,18})/);
    const num = numMatch ? numMatch[1] : '12345678901234';
    return {
      response_text: `Bank account: ${num}. Ab IFSC code bataiye.`,
      state: 'idle',
      action: { type: 'fill_form', label: 'Bank filled', current_field: 'ifsc', filled: { bank_account: num } },
    };
  }
  if (has(t, 'ifsc', 'आईएफएससी') || t.match(/[A-Za-z]{4}0\d{6}/)) {
    const codeMatch = t.match(/([A-Za-z]{4}0\d{6})/i);
    const code = codeMatch ? codeMatch[1].toUpperCase() : 'SBIN0001234';
    return {
      response_text: `IFSC: ${code}. Form almost complete hai! Boliye "save karo" to submit.`,
      state: 'idle',
      action: { type: 'fill_form', label: 'IFSC filled', filled: { ifsc: code } },
    };
  }
  if (has(t, 'save', 'सेव', 'submit', 'सबमिट', 'jama', 'जमा', 'complete', 'पूरा')) {
    return {
      response_text: 'Form successfully save ho gaya hai! Aap ise download bhi kar sakte hain.',
      state: 'idle',
      action: { type: 'fill_form', label: 'Form Saved', status: 'completed' },
    };
  }

  // --- Confirmation & control ---
  if (t === 'haan' || t === 'हाँ' || t === 'हां' || t === 'yes' || t === 'ha' || has(t, 'bhej do', 'भेज दो', 'confirm', 'theek hai', 'ठीक है', 'ok', 'ओके')) {
    return {
      response_text: 'Done! Kaam ho gaya. Aur kuch karna hai?',
      state: 'idle',
    };
  }
  if (t === 'nahi' || t === 'नहीं' || t === 'no' || has(t, 'cancel', 'कैंसल', 'mat karo', 'मत करो', 'ruk', 'रुक', 'रद्द')) {
    return {
      response_text: 'Theek hai, cancel kar diya. Boliye aur kya karna hai?',
      state: 'idle',
    };
  }
  if (has(t, 'dobara', 'दोबारा', 'repeat', 'phir se', 'फिर से')) {
    return {
      response_text: 'Main message bhej sakta hoon, form bhar sakta hoon, aur documents padh sakta hoon. Kya karein?',
      state: 'idle',
    };
  }
  if (has(t, 'dheere', 'धीरे', 'slow', 'aahista', 'आहिस्ता')) {
    return {
      response_text: 'Theek hai, main aur dheere bolunga. Aap Settings mein speed adjust bhi kar sakte hain.',
      state: 'idle',
    };
  }

  // --- Help & capabilities ---
  if (has(t, 'help', 'madad', 'मदद', 'kya kar sakte', 'क्या कर सकते', 'kya kya', 'क्या क्या', 'सहायता')) {
    return {
      response_text: 'Main teen cheezein kar sakta hoon: 1) Message bhej sakta hoon, 2) Government form bhar sakta hoon, 3) Documents padh ke samjha sakta hoon. Boliye ya type karein!',
      state: 'idle',
    };
  }
  if (has(t, 'kaun ho', 'कौन हो', 'who are you', 'what are you', 'kya ho tum', 'क्या हो तुम', 'तुम कौन')) {
    return {
      response_text: 'Main Swayam hoon — ek voice-first accessibility platform. Main aapki awaaz se kaam karta hoon, aapki speed se sunta hoon, aur Hindi-English dono samajhta hoon.',
      state: 'idle',
    };
  }
  if (has(t, 'language', 'bhasha', 'भाषा', 'हिंदी', 'अंग्रेजी', 'hindi mein', 'हिंदी में')) {
    return {
      response_text: 'Main Hindi, English, aur Hinglish teeno samajhta hoon. Aap Settings mein apni pasand ki bhasha set kar sakte hain.',
      state: 'idle',
    };
  }

  // --- Thank you & closing ---
  if (has(t, 'thank', 'shukriya', 'शुक्रिया', 'dhanyavaad', 'धन्यवाद', 'dhanyawad')) {
    return {
      response_text: 'Shukriya! Koi aur madad chahiye toh boliye. Main yahan hoon.',
      state: 'idle',
    };
  }
  if (has(t, 'bahut accha', 'बहुत अच्छा', 'great', 'amazing', 'wonderful', 'awesome', 'शानदार', 'बढ़िया')) {
    return {
      response_text: 'Shukriya! Khushi hui ki aapko accha laga. Aur kuch karna ho toh boliye!',
      state: 'idle',
    };
  }

  // --- Default fallback ---
  return {
    response_text: 'Main samajh gaya. Aap mujhse keh sakte hain: "Mummy ko message bhejo", "Pension form bharo", ya "Mera bill kitna hai?"',
    state: 'idle',
  };
}

let mockSessionCounter = 0;

export const api = {
  health: () =>
    tryOrMock(
      () => request<{ status: string; asr_model_loaded: boolean; vad_model_loaded: boolean }>('/health'),
      () => ({ status: 'demo_mode', asr_model_loaded: false, vad_model_loaded: false }),
    ),

  capabilities: () =>
    tryOrMock(
      () => request<{ features: string[]; asr_model: string; requires_api_key: boolean }>('/capabilities'),
      () => ({ features: ['transcribe', 'conversation', 'forms', 'documents', 'messages'], asr_model: 'demo', requires_api_key: false }),
    ),

  getProfile: () =>
    tryOrMock(
      () => request<Record<string, unknown>>('/profile'),
      () => ({ preferred_language: 'hi-en', pause_tolerance_ms: 4000, response_language: 'hi', response_speed: 1.0 }),
    ),

  updateProfile: (data: Record<string, unknown>) =>
    tryOrMock(
      () => request('/profile', { method: 'PUT', body: JSON.stringify(data) }),
      () => data,
    ),

  deleteProfile: () =>
    tryOrMock(
      () => request('/profile', { method: 'DELETE' }),
      () => ({}),
    ),

  transcribe: async (audioBlob: Blob, sampleRate = 16000) => {
    if (backendAlive) {
      const form = new FormData();
      form.append('audio', audioBlob, 'audio.wav');
      form.append('sample_rate', String(sampleRate));
      return request<{ text: string; language: string; processing_ms: number }>('/speech/transcribe', {
        method: 'POST',
        body: form,
      });
    }
    throw new Error('Speech transcription requires backend — use text input instead');
  },

  calibrate: async (audioBlob: Blob, sampleRate = 16000) => {
    if (backendAlive) {
      const form = new FormData();
      form.append('audio', audioBlob, 'calibration.wav');
      form.append('sample_rate', String(sampleRate));
      return request<{ profile: Record<string, unknown>; detected_pauses: number[]; computed_threshold_ms: number }>(
        '/speech/calibrate',
        { method: 'POST', body: form },
      );
    }
    return { profile: {}, detected_pauses: [1200, 1800, 2500], computed_threshold_ms: 3500 };
  },

  createSession: (language = 'hi-en') =>
    tryOrMock(
      () =>
        request<{ session_id: string; state: string; greeting: string }>('/conversation/session', {
          method: 'POST',
          body: JSON.stringify({ language }),
        }),
      () => ({
        session_id: `demo-${++mockSessionCounter}`,
        state: 'idle',
        greeting: 'Namaste! Main Swayam hoon. Aap mujhse Hindi, English, ya dono mein baat kar sakte hain.',
      }),
    ),

  sendTurn: (sessionId: string, transcript: string) =>
    tryOrMock(
      () =>
        request<Record<string, unknown>>('/conversation/turn', {
          method: 'POST',
          body: JSON.stringify({ session_id: sessionId, transcript }),
        }),
      () => mockConversationResponse(transcript),
    ),

  getSession: (sessionId: string) =>
    tryOrMock(
      () => request<Record<string, unknown>>(`/conversation/session/${sessionId}`),
      () => ({ session_id: sessionId, state: 'idle', turns: [] }),
    ),

  confirmAction: (actionId: string, sessionId: string) =>
    tryOrMock(
      () =>
        request<Record<string, unknown>>(`/actions/${actionId}/confirm`, {
          method: 'POST',
          body: JSON.stringify({ session_id: sessionId }),
        }),
      () => ({ status: 'confirmed', action_id: actionId }),
    ),

  cancelAction: (actionId: string, sessionId: string) =>
    tryOrMock(
      () =>
        request<Record<string, unknown>>(`/actions/${actionId}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ session_id: sessionId }),
        }),
      () => ({ status: 'cancelled', action_id: actionId }),
    ),

  getContacts: () =>
    tryOrMock(
      () => request<Record<string, unknown>[]>('/contacts'),
      () => MOCK_CONTACTS as unknown as Record<string, unknown>[],
    ),

  getMessages: () =>
    tryOrMock(
      () => request<Record<string, unknown>[]>('/messages'),
      () => MOCK_MESSAGES,
    ),

  getFormTemplates: () =>
    tryOrMock(
      () => request<Record<string, unknown>[]>('/forms/templates'),
      () => [MOCK_FORM_TEMPLATE] as unknown as Record<string, unknown>[],
    ),

  getFormTemplate: (id: string) =>
    tryOrMock(
      () => request<Record<string, unknown>>(`/forms/${id}`),
      () => MOCK_FORM_TEMPLATE as unknown as Record<string, unknown>,
    ),

  getSampleBill: () =>
    tryOrMock(
      () => request<Record<string, unknown>>('/documents/sample-bill'),
      () => MOCK_BILL as unknown as Record<string, unknown>,
    ),

  queryDocument: (docId: string, query: string) =>
    tryOrMock(
      () =>
        request<{ answer: string }>(`/documents/${docId}/query`, {
          method: 'POST',
          body: JSON.stringify({ query }),
        }),
      () => {
        const q = query.toLowerCase();
        if (q.includes('kitna') || q.includes('amount')) return { answer: 'Bill amount ₹1,592 hai.' };
        if (q.includes('due') || q.includes('kab')) return { answer: 'Due date 15 November 2024 hai.' };
        if (q.includes('unit')) return { answer: '245 units consumed at ₹6.5 per unit.' };
        return { answer: 'Aapka electricity bill BSES Rajdhani se hai, ₹1,592 due on 15 Nov.' };
      },
    ),

  compare: async (audioBlob: Blob, baselineSilenceMs = 2000, sampleRate = 16000) => {
    if (backendAlive) {
      const form = new FormData();
      form.append('audio', audioBlob, 'comparison.wav');
      form.append('baseline_silence_ms', String(baselineSilenceMs));
      form.append('sample_rate', String(sampleRate));
      return request<Record<string, unknown>>('/evaluation/compare', {
        method: 'POST',
        body: form,
      });
    }
    return {
      fixed: { segments: 3, avg_pause: 1200, missed_speech: true },
      adaptive: { segments: 5, avg_pause: 2800, missed_speech: false },
      improvement: 'Adaptive mode captured 2 more segments with 0 missed speech events',
    };
  },
};
