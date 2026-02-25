/**
 * Main Application — Wires all agents + engine + renderer + UI together
 */

import { FaceMorphEngine, MORPH_PARAMETERS, FACE_REGIONS } from './engine/FaceMorphEngine.js';
import { FaceRenderer } from './engine/FaceRenderer.js';
import { ConversationDirector } from './agents/ConversationDirector.js';
import { NLUAgent } from './agents/NLUAgent.js';
import { MedicalAdvisorAgent } from './agents/MedicalAdvisorAgent.js';
import { ExpressionAgent } from './agents/ExpressionAgent.js';
import { ComparisonAgent } from './agents/ComparisonAgent.js';
import { VoiceAgent } from './agents/VoiceAgent.js';

class FacialAIPlatform {
  constructor() {
    // Core engine
    this.morphEngine = new FaceMorphEngine();

    // Agents
    this.nluAgent = new NLUAgent();
    this.medicalAdvisor = new MedicalAdvisorAgent();
    this.expressionAgent = new ExpressionAgent();
    this.comparisonAgent = new ComparisonAgent();
    this.voiceAgent = new VoiceAgent();

    // Orchestrator
    this.director = new ConversationDirector({
      morphEngine: this.morphEngine,
      agents: {
        nlu: this.nluAgent,
        medicalAdvisor: this.medicalAdvisor,
        expression: this.expressionAgent,
        comparison: this.comparisonAgent,
        voice: this.voiceAgent
      }
    });

    // Renderer
    this.renderer = null;

    // UI state
    this.isVoiceMode = false;
    this.currentMode = 'text'; // text | voice | live
    this.comparisonVisible = false;
    this.activeRegionTab = 'all';
  }

  init() {
    // Init 3D renderer
    const viewport = document.getElementById('face-viewport');
    if (viewport) {
      this.renderer = new FaceRenderer(viewport);
      this.renderer.init();
    }

    // Connect morph engine to renderer
    this.morphEngine.onChange((event, state) => {
      if (this.renderer) {
        this.renderer.applyMorphState(state);
      }
      this._updateSliderUI(state);
      this._updateChangesSummary();
    });

    // Init voice agent
    this.voiceAgent.init();
    this.voiceAgent.onChange((event) => {
      if (event.type === 'transcript_final') {
        this._handleChatInput(event.text, event.speaker || 'patient');
      }
      if (event.type === 'transcript_interim') {
        this._updateInterimTranscript(event.text);
      }
    });

    // Setup UI event listeners
    this._setupUI();

    // Add welcome message
    this._addMessage('assistant', 'Welcome to your facial design consultation! I can help you visualize facial modifications in real-time. Try saying something like:\n\n• "Make my nose thinner"\n• "Add lip filler"\n• "Lift my cheekbones"\n• "Show me what a jawline filler would look like"\n\nYou can type, use voice, or we can have a live conversation. What would you like to explore?');
  }

  _setupUI() {
    // Chat input
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');

    if (chatInput) {
      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this._sendChat();
        }
      });
    }
    if (sendBtn) sendBtn.addEventListener('click', () => this._sendChat());

    // Voice toggle
    const voiceBtn = document.getElementById('voice-btn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => this._toggleVoice());
    }

    // Mode tabs
    document.querySelectorAll('[data-mode]').forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.currentMode = e.target.dataset.mode;
        document.querySelectorAll('[data-mode]').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        this._updateModeUI();
      });
    });

    // View controls
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.renderer?.setCameraView(e.target.dataset.view);
        document.querySelectorAll('[data-view]').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
      });
    });

    // Action buttons
    document.getElementById('undo-btn')?.addEventListener('click', () => {
      this.morphEngine.undo();
      this._addMessage('system', 'Change undone.');
    });
    document.getElementById('redo-btn')?.addEventListener('click', () => {
      this.morphEngine.redo();
      this._addMessage('system', 'Change redone.');
    });
    document.getElementById('reset-btn')?.addEventListener('click', () => {
      this.morphEngine.reset();
      this._addMessage('system', 'Face reset to original.');
    });
    document.getElementById('save-btn')?.addEventListener('click', () => {
      const v = this.morphEngine.saveVersion(`Version ${this.morphEngine.versions.length + 1}`);
      this._addMessage('system', `Saved as "${v.name}"`);
      this._updateVersionsList();
    });
    document.getElementById('compare-btn')?.addEventListener('click', () => {
      this.comparisonVisible = !this.comparisonVisible;
      this.renderer?.setComparisonMode(this.comparisonVisible);
      document.getElementById('compare-btn').classList.toggle('active', this.comparisonVisible);
    });
    document.getElementById('report-btn')?.addEventListener('click', () => {
      this._generateReport();
    });

    // Region tabs for sliders
    document.querySelectorAll('[data-region]').forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.activeRegionTab = e.target.dataset.region;
        document.querySelectorAll('[data-region]').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        this._renderSliders();
      });
    });

    // Expression buttons
    document.querySelectorAll('[data-expression]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const expr = await this.expressionAgent.animate(e.target.dataset.expression);
        this.renderer?.playExpression(expr);
      });
    });

    // Initial slider render
    this._renderSliders();
  }

  async _sendChat() {
    const input = document.getElementById('chat-input');
    if (!input || !input.value.trim()) return;

    const text = input.value.trim();
    input.value = '';

    this._addMessage('user', text);
    this._setThinking(true);

    try {
      const response = await this.director.processInput({
        text,
        speaker: 'patient',
        type: 'text'
      });

      this._setThinking(false);

      if (response.text) {
        this._addMessage('assistant', response.text);
      }

      // Handle render actions
      if (response.render) {
        if (response.render.action === 'animate' && response.render.expression) {
          this.renderer?.playExpression(response.render.expression);
        }
        if (response.render.action === 'camera') {
          this.renderer?.setCameraView(response.render.view || 'front');
        }
        if (response.render.action === 'comparison') {
          this.comparisonVisible = true;
          this.renderer?.setComparisonMode(true);
          document.getElementById('compare-btn')?.classList.add('active');
        }
      }

      // Voice feedback in voice/live mode
      if (this.currentMode !== 'text' && response.text) {
        this.voiceAgent.speak(response.text.replace(/[*•💉✨🔧⚠️]/g, ''));
      }
    } catch (err) {
      this._setThinking(false);
      this._addMessage('system', 'Something went wrong. Please try again.');
      console.error(err);
    }
  }

  async _handleChatInput(text, speaker) {
    this._addMessage(speaker, text);
    this._setThinking(true);

    try {
      const response = await this.director.processInput({ text, speaker, type: 'voice' });
      this._setThinking(false);

      if (response.text) {
        this._addMessage('assistant', response.text);
        this.voiceAgent.speak(response.text.replace(/[*•💉✨🔧⚠️]/g, ''));
      }
    } catch (err) {
      this._setThinking(false);
      console.error(err);
    }
  }

  _toggleVoice() {
    this.isVoiceMode = !this.isVoiceMode;
    const voiceBtn = document.getElementById('voice-btn');

    if (this.isVoiceMode) {
      this.voiceAgent.startListening('patient');
      voiceBtn?.classList.add('active', 'recording');
      voiceBtn.innerHTML = '<span class="pulse"></span> Listening...';
    } else {
      this.voiceAgent.stopListening();
      voiceBtn?.classList.remove('active', 'recording');
      voiceBtn.innerHTML = '🎤 Voice';
    }
  }

  _addMessage(role, text) {
    const messages = document.getElementById('chat-messages');
    if (!messages) return;

    const msg = document.createElement('div');
    msg.className = `message message-${role}`;

    const label = { user: 'You', patient: 'Patient', doctor: 'Doctor', assistant: 'AI Assistant', system: 'System' }[role] || role;

    msg.innerHTML = `
      <div class="message-header">${label}</div>
      <div class="message-body">${this._formatMessage(text)}</div>
    `;

    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
  }

  _formatMessage(text) {
    // Simple markdown-like formatting
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>')
      .replace(/• /g, '&bull; ');
  }

  _setThinking(isThinking) {
    const indicator = document.getElementById('thinking-indicator');
    if (indicator) {
      indicator.style.display = isThinking ? 'flex' : 'none';
    }
  }

  _updateInterimTranscript(text) {
    const interim = document.getElementById('interim-transcript');
    if (interim) {
      interim.textContent = text;
      interim.style.display = text ? 'block' : 'none';
    }
  }

  _renderSliders() {
    const container = document.getElementById('sliders-container');
    if (!container) return;

    container.innerHTML = '';

    const params = this.activeRegionTab === 'all'
      ? MORPH_PARAMETERS
      : Object.fromEntries(
          Object.entries(MORPH_PARAMETERS).filter(([, p]) => p.region === this.activeRegionTab)
        );

    for (const [key, param] of Object.entries(params)) {
      const value = this.morphEngine.get(key);
      const isChanged = value !== param.default;

      const slider = document.createElement('div');
      slider.className = `slider-row ${isChanged ? 'changed' : ''}`;
      slider.innerHTML = `
        <label class="slider-label" title="${key}">${param.label}</label>
        <input type="range" class="morph-slider" data-param="${key}"
               min="${param.min}" max="${param.max}" value="${value}" step="1">
        <span class="slider-value">${value}</span>
      `;

      const input = slider.querySelector('input');
      const valueSpan = slider.querySelector('.slider-value');

      input.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        this.morphEngine.set(key, val);
        valueSpan.textContent = val;
        slider.classList.toggle('changed', val !== param.default);
      });

      container.appendChild(slider);
    }
  }

  _updateSliderUI(state) {
    document.querySelectorAll('.morph-slider').forEach(slider => {
      const param = slider.dataset.param;
      if (state[param] !== undefined) {
        slider.value = state[param];
        const valueSpan = slider.parentElement.querySelector('.slider-value');
        if (valueSpan) valueSpan.textContent = state[param];
        slider.parentElement.classList.toggle('changed', state[param] !== 0);
      }
    });
  }

  _updateChangesSummary() {
    const summary = document.getElementById('changes-summary');
    if (!summary) return;

    const changes = this.morphEngine.getChanges();
    const count = Object.keys(changes).length;

    if (count === 0) {
      summary.innerHTML = '<span class="no-changes">No modifications yet</span>';
      return;
    }

    const regions = {};
    for (const [, change] of Object.entries(changes)) {
      if (!regions[change.region]) regions[change.region] = 0;
      regions[change.region]++;
    }

    summary.innerHTML = `<span class="change-count">${count} modifications</span> across ${
      Object.entries(regions).map(([r, c]) => `<span class="region-badge">${r} (${c})</span>`).join(' ')
    }`;
  }

  _updateVersionsList() {
    const list = document.getElementById('versions-list');
    if (!list) return;

    list.innerHTML = this.morphEngine.versions.map((v, i) => `
      <div class="version-item" data-index="${i}">
        <span class="version-name">${v.name}</span>
        <button class="version-load" onclick="window.app.morphEngine.loadVersion(${i})">Load</button>
      </div>
    `).join('');
  }

  _generateReport() {
    const report = this.comparisonAgent.generateReport(this.morphEngine);

    // Create a modal with the report
    const modal = document.createElement('div');
    modal.className = 'report-modal';
    modal.innerHTML = `
      <div class="report-content">
        <button class="report-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        <h1>${report.title}</h1>
        <p class="report-date">${new Date(report.date).toLocaleDateString()}</p>
        ${report.sections.map(s => `
          <div class="report-section">
            <h2>${s.title}</h2>
            <div class="report-section-content">${this._formatMessage(s.content)}</div>
          </div>
        `).join('')}
        <div class="report-disclaimer">${report.disclaimer}</div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  _updateModeUI() {
    const voiceBtn = document.getElementById('voice-btn');
    const chatInput = document.getElementById('chat-input');

    if (this.currentMode === 'voice' || this.currentMode === 'live') {
      if (voiceBtn) voiceBtn.style.display = 'flex';
    }
    if (this.currentMode === 'text') {
      if (this.isVoiceMode) this._toggleVoice();
      if (voiceBtn) voiceBtn.style.display = 'flex';
    }
  }
}

// Boot
window.addEventListener('DOMContentLoaded', () => {
  window.app = new FacialAIPlatform();
  window.app.init();
});
