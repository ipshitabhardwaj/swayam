export class SpeechOutput {
  private synth: SpeechSynthesis;
  private speaking = false;
  private onEnd?: () => void;

  constructor() {
    this.synth = window.speechSynthesis;
  }

  speak(text: string, options?: {
    lang?: string;
    rate?: number;
    volume?: number;
    onEnd?: () => void;
  }): void {
    if (text.startsWith('__')) return;

    this.synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    const lang = options?.lang || 'hi-IN';
    utterance.lang = lang;
    utterance.rate = options?.rate || 0.9;
    utterance.volume = options?.volume || 0.8;

    const voices = this.synth.getVoices();
    const hindiVoice = voices.find(v => v.lang.startsWith('hi'));
    const indianEnglishVoice = voices.find(v => v.lang === 'en-IN');
    if (hindiVoice && (lang === 'hi-IN' || lang === 'hi')) {
      utterance.voice = hindiVoice;
    } else if (indianEnglishVoice) {
      utterance.voice = indianEnglishVoice;
    }

    this.speaking = true;
    this.onEnd = options?.onEnd;

    utterance.onend = () => {
      this.speaking = false;
      this.onEnd?.();
    };
    utterance.onerror = () => {
      this.speaking = false;
      this.onEnd?.();
    };

    this.synth.speak(utterance);
  }

  stop(): void {
    this.synth.cancel();
    this.speaking = false;
  }

  get isSpeaking(): boolean {
    return this.speaking;
  }
}
