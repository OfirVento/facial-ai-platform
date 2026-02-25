/**
 * AGENT 2: Voice & Speech Agent
 * Handles speech-to-text, text-to-speech, and speaker identification
 * Uses Web Speech API (browser-native) with cloud fallback capability
 */

export class VoiceAgent {
  constructor() {
    this.isListening = false;
    this.recognition = null;
    this.synthesis = null;
    this.currentSpeaker = null;
    this.listeners = new Set();
    this.language = 'en-US';
    this.voicePreference = null; // for TTS
  }

  init() {
    // Speech Recognition (STT)
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.language;

        this.recognition.onresult = (event) => {
          const last = event.results[event.results.length - 1];
          const transcript = last[0].transcript;
          const isFinal = last.isFinal;

          this._notifyListeners({
            type: isFinal ? 'transcript_final' : 'transcript_interim',
            text: transcript,
            confidence: last[0].confidence,
            speaker: this.currentSpeaker
          });
        };

        this.recognition.onerror = (event) => {
          this._notifyListeners({ type: 'error', error: event.error });
        };

        this.recognition.onend = () => {
          if (this.isListening) {
            // Auto-restart if we're supposed to be listening
            try { this.recognition.start(); } catch (e) { /* already started */ }
          }
        };
      }

      // Speech Synthesis (TTS)
      this.synthesis = window.speechSynthesis;
    }
  }

  startListening(speaker = null) {
    this.currentSpeaker = speaker;
    this.isListening = true;
    if (this.recognition) {
      try {
        this.recognition.start();
        this._notifyListeners({ type: 'listening_started', speaker });
      } catch (e) {
        // Already started
      }
    }
  }

  stopListening() {
    this.isListening = false;
    if (this.recognition) {
      this.recognition.stop();
      this._notifyListeners({ type: 'listening_stopped' });
    }
  }

  async speak(text, options = {}) {
    if (!this.synthesis) return;

    // Cancel any current speech
    this.synthesis.cancel();

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = this.language;
      utterance.rate = options.rate || 0.95;
      utterance.pitch = options.pitch || 1.0;
      utterance.volume = options.volume || 0.9;

      // Use a professional, warm voice if available
      if (this.voicePreference) {
        utterance.voice = this.voicePreference;
      } else {
        const voices = this.synthesis.getVoices();
        const preferred = voices.find(v =>
          v.name.includes('Samantha') || v.name.includes('Karen') ||
          v.name.includes('Daniel') || v.name.includes('Google')
        );
        if (preferred) {
          utterance.voice = preferred;
          this.voicePreference = preferred;
        }
      }

      utterance.onend = () => {
        this._notifyListeners({ type: 'speech_ended' });
        resolve();
      };

      this._notifyListeners({ type: 'speech_started', text });
      this.synthesis.speak(utterance);
    });
  }

  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  setSpeaker(speaker) {
    this.currentSpeaker = speaker;
    this._notifyListeners({ type: 'speaker_changed', speaker });
  }

  setLanguage(lang) {
    this.language = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _notifyListeners(event) {
    for (const listener of this.listeners) {
      try { listener(event); } catch (e) { console.error(e); }
    }
  }
}

export default VoiceAgent;
