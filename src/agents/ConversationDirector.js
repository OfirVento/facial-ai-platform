/**
 * AGENT 1: Conversation Director (Orchestrator)
 * Central brain — routes all user input to specialist agents
 * Manages session state, turn-taking, and consultation flow
 */

export const CONSULTATION_PHASES = {
  INTAKE: 'intake',
  CAPTURE: 'capture',
  EXPLORATION: 'exploration',
  COMPARISON: 'comparison',
  REPORT: 'report'
};

export class ConversationDirector {
  constructor({ morphEngine, agents }) {
    this.morphEngine = morphEngine;
    this.agents = agents;
    this.phase = CONSULTATION_PHASES.INTAKE;
    this.conversationHistory = [];
    this.sessionId = crypto.randomUUID?.() || Date.now().toString(36);
    this.patientProfile = null;
    this.activeSpeaker = null; // 'doctor' | 'patient' | null
  }

  async processInput(input) {
    // input: { text, speaker, type: 'text'|'voice'|'gesture', metadata }
    this.conversationHistory.push({
      ...input,
      timestamp: Date.now(),
      phase: this.phase
    });

    // Route to appropriate agent(s) based on intent
    const intent = await this._detectIntent(input);
    const results = await this._routeToAgents(intent, input);

    // Generate orchestrated response
    const response = this._composeResponse(intent, results, input);

    this.conversationHistory.push({
      role: 'assistant',
      ...response,
      timestamp: Date.now()
    });

    return response;
  }

  async _detectIntent(input) {
    const text = input.text.toLowerCase();

    // Phase transitions
    if (text.includes('let\'s start') || text.includes('begin capture') || text.includes('take photo')) {
      return { type: 'phase_change', target: CONSULTATION_PHASES.CAPTURE };
    }
    if (text.includes('compare') || text.includes('before and after') || text.includes('side by side')) {
      return { type: 'comparison', action: 'show' };
    }
    if (text.includes('report') || text.includes('summary') || text.includes('wrap up')) {
      return { type: 'phase_change', target: CONSULTATION_PHASES.REPORT };
    }

    // Undo/redo
    if (text.includes('undo') || text.includes('go back') || text.includes('revert')) {
      return { type: 'undo' };
    }
    if (text.includes('redo')) {
      return { type: 'redo' };
    }
    if (text.includes('reset') || text.includes('start over')) {
      return { type: 'reset' };
    }

    // Save version
    if (text.includes('save') || text.includes('keep this') || text.includes('bookmark')) {
      return { type: 'save_version' };
    }

    // Expression testing
    if (text.includes('smile') || text.includes('frown') || text.includes('expression') ||
        text.includes('how would') || text.includes('when i talk') || text.includes('when i laugh')) {
      return { type: 'expression', text: input.text };
    }

    // Medical query
    if (text.includes('procedure') || text.includes('surgery') || text.includes('how long') ||
        text.includes('recovery') || text.includes('realistic') || text.includes('achievable') ||
        text.includes('filler') || text.includes('botox') || text.includes('possible')) {
      return { type: 'medical_query', text: input.text };
    }

    // Skin-related
    if (text.includes('skin') || text.includes('wrinkle') || text.includes('pore') ||
        text.includes('texture') || text.includes('tone') || text.includes('glow') ||
        text.includes('acne') || text.includes('scar')) {
      return { type: 'skin_modification', text: input.text };
    }

    // View/camera
    if (text.includes('rotate') || text.includes('side view') || text.includes('profile') ||
        text.includes('turn') || text.includes('angle') || text.includes('front view')) {
      return { type: 'camera', text: input.text };
    }

    // Default: facial modification request
    return { type: 'face_modification', text: input.text };
  }

  async _routeToAgents(intent, input) {
    const results = {};

    switch (intent.type) {
      case 'face_modification': {
        // NLU Agent → Face Morph Agent → Visual Render Agent
        const morphCommands = await this.agents.nlu.parse(input.text);
        results.morphCommands = morphCommands;
        results.applied = this.morphEngine.applyChanges(morphCommands.parameters);
        results.render = { action: 'update' };
        break;
      }

      case 'skin_modification': {
        const skinCommands = await this.agents.nlu.parseSkin(input.text);
        results.skinCommands = skinCommands;
        results.applied = this.morphEngine.applyChanges(skinCommands.parameters);
        results.render = { action: 'update' };
        break;
      }

      case 'medical_query': {
        const clinicalMap = this.morphEngine.getClinicalMapping();
        results.medical = await this.agents.medicalAdvisor.analyze(input.text, clinicalMap);
        break;
      }

      case 'expression': {
        results.expression = await this.agents.expression.animate(input.text);
        results.render = { action: 'animate', expression: results.expression };
        break;
      }

      case 'comparison': {
        results.comparison = this.agents.comparison.generateComparison(this.morphEngine);
        results.render = { action: 'comparison' };
        break;
      }

      case 'undo':
        this.morphEngine.undo();
        results.render = { action: 'update' };
        results.message = 'Change undone.';
        break;

      case 'redo':
        this.morphEngine.redo();
        results.render = { action: 'update' };
        results.message = 'Change redone.';
        break;

      case 'reset':
        this.morphEngine.reset();
        results.render = { action: 'update' };
        results.message = 'Face reset to original.';
        break;

      case 'save_version': {
        const versionCount = this.morphEngine.versions.length + 1;
        const version = this.morphEngine.saveVersion(`Version ${versionCount}`);
        results.message = `Saved as "${version.name}"`;
        break;
      }

      case 'camera':
        results.camera = this._parseCameraCommand(input.text);
        results.render = { action: 'camera', ...results.camera };
        break;

      case 'phase_change':
        this.phase = intent.target;
        results.phaseChange = intent.target;
        break;
    }

    return results;
  }

  _composeResponse(intent, results, input) {
    const response = {
      text: '',
      actions: [],
      morphState: this.morphEngine.currentState,
      render: results.render || null,
      phase: this.phase
    };

    if (results.message) {
      response.text = results.message;
    }

    if (results.applied && results.applied.length > 0) {
      const changeDesc = results.applied
        .map(c => `${c.label}: ${c.value > 0 ? '+' : ''}${c.value}`)
        .join(', ');
      response.text = `Applied: ${changeDesc}. How does this look?`;
      response.actions.push({ type: 'morph_update', changes: results.applied });
    }

    if (results.morphCommands?.explanation) {
      response.text = results.morphCommands.explanation + ' ' + (response.text || '');
    }

    if (results.medical) {
      response.text = results.medical.response;
      response.actions.push({ type: 'medical_info', data: results.medical });
    }

    if (results.expression) {
      response.text = `Showing ${results.expression.name} expression on modified face...`;
      response.actions.push({ type: 'animate', expression: results.expression });
    }

    if (results.comparison) {
      response.text = 'Here\'s your before and after comparison.';
      response.actions.push({ type: 'comparison', data: results.comparison });
    }

    if (results.camera) {
      response.text = `Rotating to ${results.camera.view} view.`;
    }

    if (results.phaseChange) {
      const phaseMessages = {
        [CONSULTATION_PHASES.CAPTURE]: 'Let\'s capture your face. Please look straight at the camera.',
        [CONSULTATION_PHASES.EXPLORATION]: 'Great! Your 3D model is ready. What would you like to explore?',
        [CONSULTATION_PHASES.COMPARISON]: 'Let\'s review the changes we\'ve made.',
        [CONSULTATION_PHASES.REPORT]: 'Let me prepare your consultation report.'
      };
      response.text = phaseMessages[results.phaseChange] || '';
    }

    return response;
  }

  _parseCameraCommand(text) {
    const lower = text.toLowerCase();
    if (lower.includes('profile') || lower.includes('side')) return { view: 'profile', angle: 90 };
    if (lower.includes('three quarter') || lower.includes('3/4')) return { view: 'three-quarter', angle: 45 };
    if (lower.includes('front')) return { view: 'front', angle: 0 };
    if (lower.includes('below') || lower.includes('under')) return { view: 'below', angle: -30 };
    if (lower.includes('above') || lower.includes('top')) return { view: 'above', angle: 30 };
    return { view: 'free', angle: 0 };
  }

  getSessionSummary() {
    return {
      sessionId: this.sessionId,
      phase: this.phase,
      changes: this.morphEngine.getChanges(),
      versions: this.morphEngine.versions,
      clinicalMapping: this.morphEngine.getClinicalMapping(),
      conversationLength: this.conversationHistory.length,
      timestamp: Date.now()
    };
  }
}

export default ConversationDirector;
