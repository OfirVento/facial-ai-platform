/**
 * AGENT 8: Expression & Emotion Agent
 * Animates the modified face with natural expressions
 * Shows how changes look when smiling, talking, frowning, etc.
 */

export const EXPRESSIONS = {
  smile: {
    name: 'Smile',
    blendshapes: {
      mouthSmile_L: 0.8, mouthSmile_R: 0.8,
      cheekSquint_L: 0.4, cheekSquint_R: 0.4,
      eyeSquint_L: 0.3, eyeSquint_R: 0.3,
      mouthOpen: 0.1,
      browInnerUp: 0.1
    },
    duration: 2000,
    easeIn: 400,
    easeOut: 600
  },
  big_smile: {
    name: 'Big Smile',
    blendshapes: {
      mouthSmile_L: 1.0, mouthSmile_R: 1.0,
      cheekSquint_L: 0.7, cheekSquint_R: 0.7,
      eyeSquint_L: 0.5, eyeSquint_R: 0.5,
      mouthOpen: 0.3,
      browInnerUp: 0.2,
      noseSneer_L: 0.1, noseSneer_R: 0.1
    },
    duration: 2500,
    easeIn: 500,
    easeOut: 700
  },
  subtle_smile: {
    name: 'Subtle Smile',
    blendshapes: {
      mouthSmile_L: 0.4, mouthSmile_R: 0.4,
      cheekSquint_L: 0.15, cheekSquint_R: 0.15,
      eyeSquint_L: 0.1, eyeSquint_R: 0.1
    },
    duration: 1500,
    easeIn: 400,
    easeOut: 500
  },
  frown: {
    name: 'Frown',
    blendshapes: {
      mouthFrown_L: 0.6, mouthFrown_R: 0.6,
      browDown_L: 0.5, browDown_R: 0.5,
      browInnerUp: 0.3,
      mouthPucker: 0.1
    },
    duration: 2000,
    easeIn: 500,
    easeOut: 600
  },
  surprise: {
    name: 'Surprise',
    blendshapes: {
      browInnerUp: 0.8, browOuterUp_L: 0.7, browOuterUp_R: 0.7,
      eyeWide_L: 0.7, eyeWide_R: 0.7,
      mouthOpen: 0.5,
      jawOpen: 0.3
    },
    duration: 1500,
    easeIn: 200,
    easeOut: 600
  },
  thinking: {
    name: 'Thinking',
    blendshapes: {
      browDown_L: 0.3, browInnerUp: 0.2,
      eyeSquint_L: 0.2,
      mouthPucker: 0.2,
      mouthLeft: 0.15
    },
    duration: 2000,
    easeIn: 600,
    easeOut: 600
  },
  talking: {
    name: 'Talking',
    sequence: [
      { mouthOpen: 0.3, jawOpen: 0.2, mouthSmile_L: 0.1, mouthSmile_R: 0.1 },
      { mouthOpen: 0.1, jawOpen: 0.05, mouthPucker: 0.2 },
      { mouthOpen: 0.4, jawOpen: 0.25, mouthSmile_L: 0.15, mouthSmile_R: 0.15 },
      { mouthOpen: 0.05, jawOpen: 0.02, mouthFunnel: 0.3 },
      { mouthOpen: 0.35, jawOpen: 0.2, mouthLeft: 0.05 },
      { mouthOpen: 0.15, jawOpen: 0.1, mouthRight: 0.05 },
      { mouthOpen: 0.3, jawOpen: 0.2, mouthSmile_L: 0.2, mouthSmile_R: 0.2 },
      { mouthOpen: 0.05, jawOpen: 0.02 },
    ],
    duration: 4000,
    easeIn: 100,
    easeOut: 200,
    loop: true
  },
  resting: {
    name: 'Resting',
    blendshapes: {
      mouthClose: 0.1,
      eyeSquint_L: 0.05, eyeSquint_R: 0.05
    },
    duration: 1000,
    easeIn: 500,
    easeOut: 500
  },
  laugh: {
    name: 'Laugh',
    sequence: [
      { mouthSmile_L: 0.9, mouthSmile_R: 0.9, mouthOpen: 0.4, cheekSquint_L: 0.6, cheekSquint_R: 0.6, eyeSquint_L: 0.5, eyeSquint_R: 0.5 },
      { mouthSmile_L: 0.7, mouthSmile_R: 0.7, mouthOpen: 0.2, cheekSquint_L: 0.5, cheekSquint_R: 0.5, eyeSquint_L: 0.4, eyeSquint_R: 0.4 },
      { mouthSmile_L: 1.0, mouthSmile_R: 1.0, mouthOpen: 0.5, cheekSquint_L: 0.7, cheekSquint_R: 0.7, eyeSquint_L: 0.6, eyeSquint_R: 0.6, jawOpen: 0.2 },
      { mouthSmile_L: 0.8, mouthSmile_R: 0.8, mouthOpen: 0.3, cheekSquint_L: 0.5, cheekSquint_R: 0.5, eyeSquint_L: 0.4, eyeSquint_R: 0.4 },
    ],
    duration: 3000,
    easeIn: 200,
    easeOut: 400,
    loop: false
  },
  concerned: {
    name: 'Concerned',
    blendshapes: {
      browInnerUp: 0.6, browDown_L: 0.2, browDown_R: 0.2,
      mouthFrown_L: 0.3, mouthFrown_R: 0.3,
      mouthPucker: 0.1
    },
    duration: 2000,
    easeIn: 500,
    easeOut: 500
  }
};

export class ExpressionAgent {
  constructor() {
    this.currentExpression = null;
    this.animationFrame = null;
    this.listeners = new Set();
  }

  async animate(text) {
    const expressionKey = this._detectExpression(text);
    const expression = EXPRESSIONS[expressionKey];

    if (!expression) {
      return { name: 'neutral', blendshapes: {}, duration: 0 };
    }

    this.currentExpression = expression;
    this._notifyListeners({ type: 'expression_start', expression });

    return {
      ...expression,
      key: expressionKey,
      isSequence: !!expression.sequence,
      totalDuration: expression.duration
    };
  }

  _detectExpression(text) {
    const lower = text.toLowerCase();
    if (lower.includes('big smile') || lower.includes('wide smile') || lower.includes('grin')) return 'big_smile';
    if (lower.includes('subtle smile') || lower.includes('slight smile') || lower.includes('soft smile')) return 'subtle_smile';
    if (lower.includes('smile') || lower.includes('happy') || lower.includes('smiling')) return 'smile';
    if (lower.includes('laugh') || lower.includes('laughing')) return 'laugh';
    if (lower.includes('frown') || lower.includes('sad') || lower.includes('unhappy')) return 'frown';
    if (lower.includes('surprise') || lower.includes('shocked') || lower.includes('amazed')) return 'surprise';
    if (lower.includes('think') || lower.includes('ponder')) return 'thinking';
    if (lower.includes('talk') || lower.includes('speak') || lower.includes('conversation')) return 'talking';
    if (lower.includes('concern') || lower.includes('worried')) return 'concerned';
    if (lower.includes('rest') || lower.includes('neutral') || lower.includes('relax')) return 'resting';
    return 'smile'; // default
  }

  getAvailableExpressions() {
    return Object.entries(EXPRESSIONS).map(([key, expr]) => ({
      key,
      name: expr.name,
      isSequence: !!expr.sequence,
      duration: expr.duration
    }));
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

export default ExpressionAgent;
