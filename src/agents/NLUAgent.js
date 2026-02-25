/**
 * AGENT 3: Natural Language Understanding Agent
 * Parses conversational input into structured facial modification commands
 * Maps "make my nose thinner" → { nose_bridge_width: -20, nose_tip_width: -15 }
 */

// Intensity mapping for natural language
const INTENSITY_MAP = {
  'tiny': 5, 'very subtle': 5, 'barely': 5,
  'subtle': 10, 'slight': 10, 'a touch': 10, 'a hint': 10,
  'a little': 15, 'a bit': 15, 'slightly': 15, 'just a tad': 15,
  'moderate': 25, 'moderately': 25, 'some': 25,
  'noticeable': 35, 'noticeably': 35, 'good amount': 35,
  'more': 20, 'a lot': 45, 'a lot more': 45,
  'significant': 50, 'significantly': 50, 'quite a bit': 50,
  'dramatic': 65, 'dramatically': 65, 'major': 65,
  'extreme': 80, 'maximum': 100, 'way more': 60,
  'less': -15, 'a little less': -10, 'way less': -40, 'much less': -30,
};

// Natural language → morph parameter mappings
const FACIAL_INTENT_MAP = {
  // NOSE
  'nose thinner': { nose_width: -25, nose_bridge_width: -20, nose_tip_width: -15 },
  'nose wider': { nose_width: 20, nose_bridge_width: 15 },
  'nose smaller': { nose_length: -20, nose_width: -15, nose_tip_width: -15, nose_height: -10 },
  'nose bigger': { nose_length: 15, nose_width: 10, nose_height: 10 },
  'nose shorter': { nose_length: -20 },
  'nose longer': { nose_length: 15 },
  'nose bridge': { nose_bridge_height: 15, nose_bridge_width: -10 },
  'nose bridge narrower': { nose_bridge_width: -20 },
  'nose bridge higher': { nose_bridge_height: 20 },
  'nose bridge bump': { nose_bridge_bump: -25 },
  'remove bump': { nose_bridge_bump: -40 },
  'nose tip': { nose_tip_refinement: 20 },
  'nose tip up': { nose_tip_rotation: 15 },
  'nose tip down': { nose_tip_rotation: -15 },
  'nose tip smaller': { nose_tip_width: -20, nose_tip_refinement: 15 },
  'nostril': { nostril_width: -15, nostril_flare: -10 },
  'nostril smaller': { nostril_width: -20, nostril_flare: -15 },
  'rhinoplasty': { nose_bridge_width: -15, nose_tip_refinement: 20, nose_tip_rotation: 10, nostril_flare: -10 },

  // LIPS
  'lip filler': { lip_upper_volume: 12, lip_lower_volume: 8, vermillion_border: 10 },
  'fuller lips': { lip_upper_volume: 20, lip_lower_volume: 15, lip_projection: 10 },
  'bigger lips': { lip_upper_volume: 25, lip_lower_volume: 20 },
  'lip volume': { lip_upper_volume: 15, lip_lower_volume: 12 },
  'upper lip': { lip_upper_volume: 20, cupid_bow: 10 },
  'lower lip': { lip_lower_volume: 20 },
  'lip lift': { lip_upper_height: 15, lip_corner_lift: 10 },
  'lip corner': { lip_corner_lift: 15 },
  'cupid bow': { cupid_bow: 15 },
  'thinner lips': { lip_upper_volume: -15, lip_lower_volume: -10 },
  'lip lines': { lip_line_smoker: -25 },

  // CHEEKS & CONTOUR
  'cheekbone': { cheekbone_height: 15, cheekbone_prominence: 20 },
  'higher cheekbones': { cheekbone_height: 25, cheekbone_prominence: 15 },
  'cheek filler': { cheek_fullness: 20, cheekbone_prominence: 10 },
  'cheek hollow': { cheek_hollow: -20, cheek_fullness: -10 },
  'buccal fat': { cheek_hollow: -25, face_taper: -10 },
  'nasolabial': { nasolabial_fold: -30 },
  'nasolabial fold': { nasolabial_fold: -35, cheek_fullness: 10 },
  'marionette': { marionette_line: -30 },
  'jowl': { jowl_fullness: -25, jawline_definition: 15 },
  'face slimmer': { jaw_width: -20, cheek_hollow: -10, face_taper: -15 },
  'face wider': { jaw_width: 15, cheekbone_width: 10 },

  // JAW & CHIN
  'jawline': { jawline_definition: 25, jaw_sharpness: 15 },
  'sharper jaw': { jaw_sharpness: 30, jawline_definition: 20 },
  'jaw filler': { jaw_angle: 15, jawline_definition: 20 },
  'wider jaw': { jaw_width: 20 },
  'narrower jaw': { jaw_width: -25, face_taper: -10 },
  'chin projection': { chin_projection: 20 },
  'chin forward': { chin_projection: 25, chin_depth: 15 },
  'smaller chin': { chin_height: -15, chin_projection: -10 },
  'bigger chin': { chin_height: 10, chin_projection: 20 },
  'chin filler': { chin_projection: 15, chin_point: 10 },
  'double chin': { double_chin: -35, neck_definition: 15 },
  'chin cleft': { chin_cleft: 20 },

  // EYES
  'bigger eyes': { eye_size: 20, eye_height: 10, eye_width: 10 },
  'smaller eyes': { eye_size: -15 },
  'eye lift': { eye_tilt: 10, brow_height: 15 },
  'eye wider': { eye_width: 15 },
  'under eye': { tear_trough_depth: -25, lower_eyelid_puff: -20 },
  'tear trough': { tear_trough_depth: -30, dark_circles: -20 },
  'eye bag': { lower_eyelid_puff: -30, tear_trough_depth: -20 },
  'dark circle': { dark_circles: -30 },
  'eyelid': { upper_eyelid_fold: 15, upper_eyelid_height: 10 },
  'hooded eye': { upper_eyelid_droop: -20, upper_eyelid_fold: 20 },
  'blepharoplasty': { upper_eyelid_droop: -25, lower_eyelid_puff: -20, upper_eyelid_fold: 15 },
  'crow feet': { crow_feet: -30 },
  'crows feet': { crow_feet: -30 },

  // BROWS
  'brow lift': { brow_height: 20, brow_arch: 10 },
  'higher brows': { brow_height: 25 },
  'brow arch': { brow_arch: 20 },
  'eleven lines': { glabella_lines: -30 },
  'frown lines': { glabella_lines: -30 },
  'glabella': { glabella_lines: -35 },

  // FOREHEAD
  'forehead wrinkles': { skin_wrinkle_forehead: -30 },
  'forehead botox': { skin_wrinkle_forehead: -40, forehead_round: 5 },
  'smooth forehead': { skin_wrinkle_forehead: -35 },
  'bigger forehead': { forehead_height: 20 },
  'smaller forehead': { forehead_height: -15 },
  'temple filler': { temple_width: 15, temple_depth: 10 },

  // SKIN
  'better skin': { skin_smoothness: 25, skin_pore_size: -20, skin_tone_evenness: 20, skin_brightness: 15 },
  'smoother skin': { skin_smoothness: 30, skin_pore_size: -25 },
  'glow': { skin_brightness: 25, skin_hydration: 20 },
  'firmer skin': { skin_firmness: 25, skin_elasticity: 20 },
  'clear skin': { skin_acne_scarring: -30, skin_smoothness: 20 },
  'even skin': { skin_tone_evenness: 30, skin_pigmentation: -20 },
  'younger skin': { skin_smoothness: 20, skin_firmness: 20, skin_elasticity: 15, skin_brightness: 10 },
  'anti aging': { skin_smoothness: 20, skin_firmness: 25, skin_elasticity: 20, skin_wrinkle_forehead: -20, crow_feet: -20 },

  // FULL FACE
  'facelift': { jowl_fullness: -25, nasolabial_fold: -20, jawline_definition: 15, skin_firmness: 20, cheek_fullness: 10 },
  'refreshed': { tear_trough_depth: -15, dark_circles: -15, skin_brightness: 15, brow_height: 10, skin_firmness: 10 },
  'younger': { skin_smoothness: 15, skin_firmness: 15, nasolabial_fold: -15, marionette_line: -15, brow_height: 10, tear_trough_depth: -15 },
  'natural': { /* reduces current changes by 30% — handled specially */ },
};

export class NLUAgent {
  constructor() {
    this.context = [];
  }

  async parse(text) {
    const lower = text.toLowerCase();
    const result = {
      parameters: {},
      explanation: '',
      confidence: 0,
      region: null
    };

    // Detect intensity modifier
    let intensityMultiplier = 1.0;
    for (const [phrase, value] of Object.entries(INTENSITY_MAP)) {
      if (lower.includes(phrase)) {
        if (value < 0) {
          // "less" modifiers — invert direction
          intensityMultiplier = value / -15; // normalize to ~1.0 scale but negative
        } else {
          intensityMultiplier = value / 25; // normalize: 25 = 1.0x
        }
        break;
      }
    }

    // Find best matching intent
    let bestMatch = null;
    let bestMatchLength = 0;

    for (const [phrase, params] of Object.entries(FACIAL_INTENT_MAP)) {
      const words = phrase.split(' ');
      const allMatch = words.every(w => lower.includes(w));
      if (allMatch && phrase.length > bestMatchLength) {
        bestMatch = { phrase, params };
        bestMatchLength = phrase.length;
      }
    }

    if (bestMatch) {
      // Apply intensity multiplier to matched parameters
      for (const [param, value] of Object.entries(bestMatch.params)) {
        result.parameters[param] = Math.round(value * intensityMultiplier);
      }
      result.confidence = 0.85;
      result.explanation = `I understood "${bestMatch.phrase}" — applying changes now.`;
    } else {
      // Fallback: try to detect any facial region mentioned
      result.confidence = 0.3;
      result.explanation = 'I\'m not sure exactly what change you\'d like. Could you be more specific? For example: "make my nose thinner" or "add lip filler" or "lift my cheekbones".';
    }

    // Store context for follow-ups
    this.context.push({ text, result: { ...result } });

    return result;
  }

  async parseSkin(text) {
    // Delegate to parse with skin-specific handling
    return this.parse(text);
  }

  // Handle relative/follow-up commands
  parseRelative(text) {
    const lower = text.toLowerCase();
    const lastContext = this.context[this.context.length - 1];

    if (!lastContext) return null;

    let multiplier = 1.0;
    if (lower.includes('more') || lower.includes('increase')) multiplier = 0.5;
    if (lower.includes('less') || lower.includes('reduce') || lower.includes('too much')) multiplier = -0.3;
    if (lower.includes('way more')) multiplier = 1.0;
    if (lower.includes('way less') || lower.includes('much less')) multiplier = -0.6;
    if (lower.includes('double')) multiplier = 1.0;
    if (lower.includes('half')) multiplier = -0.5;

    const deltas = {};
    for (const [param, value] of Object.entries(lastContext.result.parameters)) {
      deltas[param] = Math.round(value * multiplier);
    }

    return { parameters: deltas, explanation: `Adjusting previous changes...` };
  }
}

export default NLUAgent;
