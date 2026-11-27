export type Language = 'hi' | 'en' | 'hi-en';

export type ConversationState =
  | 'idle'
  | 'listening'
  | 'waiting_through_pause'
  | 'transcribing'
  | 'interpreting'
  | 'clarifying'
  | 'confirming'
  | 'executing'
  | 'completed'
  | 'cancelled'
  | 'error';

export type ActionType =
  | 'send_message'
  | 'update_message'
  | 'select_contact'
  | 'fill_form'
  | 'update_form_field'
  | 'save_form'
  | 'read_document'
  | 'query_document'
  | 'repeat_response'
  | 'cancel_action'
  | 'confirm_action'
  | 'update_preference'
  | 'navigate'
  | 'request_help';

export type ActionStatus =
  | 'draft'
  | 'pending_confirmation'
  | 'confirmed'
  | 'executing'
  | 'completed'
  | 'cancelled'
  | 'failed';

export interface CommunicationProfile {
  id: string;
  preferred_language: Language;
  response_language: Language;
  speaking_pace: string;
  pause_tolerance_ms: number;
  response_speed: number;
  response_volume: number;
  text_size: string;
  high_contrast: boolean;
  reduced_motion: boolean;
  custom_vocabulary: string[];
  calibrated: boolean;
}

export interface ActionObject {
  id: string;
  action_type: ActionType;
  original_transcript: string;
  parameters: Record<string, unknown>;
  missing_fields: string[];
  uncertain_fields: string[];
  status: ActionStatus;
  confirmation_status: boolean;
  version: number;
  created_at: string;
  execution_result?: Record<string, unknown>;
}

export interface Contact {
  id: string;
  name: string;
  aliases: string[];
  relation: string;
  language: Language;
}

export interface Message {
  id: string;
  recipient_id: string;
  recipient_name: string;
  content: string;
  status: string;
  created_at: string;
}

export interface ConversationTurnData {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  transcript: string;
  action?: ActionObject;
  state: ConversationState;
  timestamp: string;
}

export interface FormTemplate {
  id: string;
  name: string;
  name_hi: string;
  description: string;
  fields: FormField[];
}

export interface FormField {
  id: string;
  label: string;
  label_hi: string;
  prompt_hi: string;
  prompt_en: string;
  type: string;
  required: boolean;
  order: number;
  min?: number;
  max?: number;
}

export interface DocumentInfo {
  id: string;
  filename: string;
  doc_type: string;
  extracted_text: string;
  structured_data: Record<string, unknown>;
}

export interface ComparisonResult {
  id: string;
  audio_duration_ms: number;
  baseline_config: Record<string, unknown>;
  adaptive_config: Record<string, unknown>;
  baseline_endpoint_ms: number;
  adaptive_endpoint_ms: number;
  baseline_transcript: string;
  adaptive_transcript: string;
  baseline_intent: Record<string, unknown> | null;
  adaptive_intent: Record<string, unknown> | null;
  baseline_complete: boolean;
  adaptive_complete: boolean;
  processing_latency_ms: number;
}

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  silenceDurationMs: number;
  thresholdMs: number;
  speechConfidence: number;
  conversationState: ConversationState;
}
