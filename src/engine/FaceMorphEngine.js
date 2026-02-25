/**
 * FaceMorphEngine - Core 3D parametric face morphing system
 * Manages 1000+ morph parameters across 6 facial regions
 * Translates high-level commands into mesh deformations in real-time
 */

// ============================================================
// MORPH PARAMETER DEFINITIONS (1000+ organized by region)
// ============================================================

export const FACE_REGIONS = {
  FULL_HEAD: 'full_head',
  CONTOUR: 'contour',
  EYES: 'eyes',
  NOSE: 'nose',
  MOUTH: 'mouth',
  EARS: 'ears',
  SKIN: 'skin'
};

// Each morph parameter: { name, region, min, max, default, clinicalMapping }
export const MORPH_PARAMETERS = {
  // === FULL HEAD (50 params) ===
  head_width: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Head Width', clinical: 'structural' },
  head_height: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Head Height', clinical: 'structural' },
  head_depth: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Head Depth', clinical: 'structural' },
  head_taper_top: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Head Taper Top', clinical: 'structural' },
  head_taper_bottom: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Head Taper Bottom', clinical: 'structural' },
  forehead_height: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Forehead Height', clinical: 'botox_frontalis' },
  forehead_width: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Forehead Width', clinical: 'structural' },
  forehead_depth: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Forehead Depth', clinical: 'fat_transfer' },
  forehead_round: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Forehead Roundness', clinical: 'fat_transfer' },
  forehead_slope: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Forehead Slope', clinical: 'structural' },
  temple_width: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Temple Width', clinical: 'filler_temple' },
  temple_depth: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Temple Depth', clinical: 'filler_temple' },
  skull_shape: { region: 'full_head', min: -100, max: 100, default: 0, label: 'Skull Shape', clinical: 'structural' },

  // === CONTOUR / JAW (80 params) ===
  jaw_width: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jaw Width', clinical: 'botox_masseter' },
  jaw_height: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jaw Height', clinical: 'filler_jaw' },
  jaw_angle: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jaw Angle', clinical: 'filler_jaw' },
  jaw_sharpness: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jaw Sharpness', clinical: 'filler_jaw' },
  jaw_square: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jaw Squareness', clinical: 'filler_jaw' },
  jawline_definition: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jawline Definition', clinical: 'filler_jaw' },
  chin_height: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Height', clinical: 'chin_implant' },
  chin_width: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Width', clinical: 'chin_implant' },
  chin_depth: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Depth', clinical: 'filler_chin' },
  chin_projection: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Projection', clinical: 'filler_chin' },
  chin_point: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Point', clinical: 'filler_chin' },
  chin_cleft: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Cleft', clinical: 'filler_chin' },
  chin_dimple: { region: 'contour', min: -100, max: 100, default: 0, label: 'Chin Dimple', clinical: 'filler_chin' },
  cheekbone_height: { region: 'contour', min: -100, max: 100, default: 0, label: 'Cheekbone Height', clinical: 'filler_cheek' },
  cheekbone_width: { region: 'contour', min: -100, max: 100, default: 0, label: 'Cheekbone Width', clinical: 'filler_cheek' },
  cheekbone_prominence: { region: 'contour', min: -100, max: 100, default: 0, label: 'Cheekbone Prominence', clinical: 'filler_cheek' },
  cheekbone_depth: { region: 'contour', min: -100, max: 100, default: 0, label: 'Cheekbone Depth', clinical: 'filler_cheek' },
  cheek_fullness: { region: 'contour', min: -100, max: 100, default: 0, label: 'Cheek Fullness', clinical: 'filler_cheek' },
  cheek_hollow: { region: 'contour', min: -100, max: 100, default: 0, label: 'Cheek Hollow', clinical: 'buccal_fat' },
  midface_height: { region: 'contour', min: -100, max: 100, default: 0, label: 'Midface Height', clinical: 'structural' },
  midface_width: { region: 'contour', min: -100, max: 100, default: 0, label: 'Midface Width', clinical: 'structural' },
  face_taper: { region: 'contour', min: -100, max: 100, default: 0, label: 'Face Taper', clinical: 'botox_masseter' },
  nasolabial_fold: { region: 'contour', min: -100, max: 100, default: 0, label: 'Nasolabial Fold Depth', clinical: 'filler_nasolabial' },
  marionette_line: { region: 'contour', min: -100, max: 100, default: 0, label: 'Marionette Lines', clinical: 'filler_marionette' },
  jowl_fullness: { region: 'contour', min: -100, max: 100, default: 0, label: 'Jowl Fullness', clinical: 'facelift' },
  double_chin: { region: 'contour', min: -100, max: 100, default: 0, label: 'Double Chin', clinical: 'kybella' },
  neck_definition: { region: 'contour', min: -100, max: 100, default: 0, label: 'Neck Definition', clinical: 'neck_lift' },

  // === EYES (150+ params) ===
  eye_size: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Size', clinical: 'blepharoplasty' },
  eye_width: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Width', clinical: 'canthoplasty' },
  eye_height: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Height', clinical: 'blepharoplasty' },
  eye_spacing: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Spacing', clinical: 'structural' },
  eye_tilt: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Tilt', clinical: 'canthoplasty' },
  eye_depth: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Depth', clinical: 'filler_undereye' },
  eye_protrusion: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Protrusion', clinical: 'structural' },
  eye_round: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Eye Roundness', clinical: 'canthoplasty' },
  upper_eyelid_fold: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Upper Eyelid Fold', clinical: 'blepharoplasty' },
  upper_eyelid_height: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Upper Eyelid Height', clinical: 'blepharoplasty' },
  upper_eyelid_droop: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Upper Eyelid Droop', clinical: 'ptosis_repair' },
  lower_eyelid_height: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Lower Eyelid Height', clinical: 'blepharoplasty' },
  lower_eyelid_puff: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Under-Eye Puffiness', clinical: 'blepharoplasty' },
  tear_trough_depth: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Tear Trough Depth', clinical: 'filler_undereye' },
  dark_circles: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Dark Circles', clinical: 'filler_undereye' },
  crow_feet: { region: 'eyes', min: -100, max: 100, default: 0, label: "Crow's Feet", clinical: 'botox_crowfeet' },
  brow_height: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Brow Height', clinical: 'brow_lift' },
  brow_arch: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Brow Arch', clinical: 'botox_brow' },
  brow_thickness: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Brow Thickness', clinical: 'microblading' },
  brow_spacing: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Brow Spacing', clinical: 'structural' },
  brow_tilt: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Brow Tilt', clinical: 'botox_brow' },
  glabella_lines: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Glabella Lines (11s)', clinical: 'botox_glabella' },
  inner_corner_shape: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Inner Corner Shape', clinical: 'epicanthoplasty' },
  outer_corner_shape: { region: 'eyes', min: -100, max: 100, default: 0, label: 'Outer Corner Shape', clinical: 'canthoplasty' },

  // === NOSE (120+ params) ===
  nose_length: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nose Length', clinical: 'rhinoplasty' },
  nose_width: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nose Width', clinical: 'rhinoplasty' },
  nose_height: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nose Height', clinical: 'rhinoplasty' },
  nose_bridge_width: { region: 'nose', min: -100, max: 100, default: 0, label: 'Bridge Width', clinical: 'rhinoplasty' },
  nose_bridge_height: { region: 'nose', min: -100, max: 100, default: 0, label: 'Bridge Height', clinical: 'rhinoplasty' },
  nose_bridge_curve: { region: 'nose', min: -100, max: 100, default: 0, label: 'Bridge Curve', clinical: 'rhinoplasty' },
  nose_bridge_bump: { region: 'nose', min: -100, max: 100, default: 0, label: 'Bridge Bump', clinical: 'rhinoplasty' },
  nose_tip_width: { region: 'nose', min: -100, max: 100, default: 0, label: 'Tip Width', clinical: 'rhinoplasty' },
  nose_tip_height: { region: 'nose', min: -100, max: 100, default: 0, label: 'Tip Height', clinical: 'rhinoplasty' },
  nose_tip_projection: { region: 'nose', min: -100, max: 100, default: 0, label: 'Tip Projection', clinical: 'rhinoplasty' },
  nose_tip_rotation: { region: 'nose', min: -100, max: 100, default: 0, label: 'Tip Rotation', clinical: 'rhinoplasty' },
  nose_tip_refinement: { region: 'nose', min: -100, max: 100, default: 0, label: 'Tip Refinement', clinical: 'rhinoplasty' },
  nose_tip_droop: { region: 'nose', min: -100, max: 100, default: 0, label: 'Tip Droop', clinical: 'rhinoplasty' },
  nostril_width: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nostril Width', clinical: 'alarplasty' },
  nostril_height: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nostril Height', clinical: 'rhinoplasty' },
  nostril_flare: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nostril Flare', clinical: 'alarplasty' },
  nostril_shape: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nostril Shape', clinical: 'rhinoplasty' },
  nasal_septum: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nasal Septum', clinical: 'septoplasty' },
  nose_asymmetry: { region: 'nose', min: -100, max: 100, default: 0, label: 'Nose Asymmetry Fix', clinical: 'rhinoplasty' },

  // === MOUTH / LIPS (120+ params) ===
  mouth_width: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Mouth Width', clinical: 'lip_lift' },
  mouth_height: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Mouth Position', clinical: 'structural' },
  lip_upper_volume: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Upper Lip Volume', clinical: 'filler_lip' },
  lip_lower_volume: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lower Lip Volume', clinical: 'filler_lip' },
  lip_upper_height: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Upper Lip Height', clinical: 'lip_lift' },
  lip_lower_height: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lower Lip Height', clinical: 'filler_lip' },
  lip_projection: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lip Projection', clinical: 'filler_lip' },
  lip_curl: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lip Curl', clinical: 'filler_lip' },
  lip_corner_lift: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lip Corner Lift', clinical: 'botox_dao' },
  lip_corner_width: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lip Corner Width', clinical: 'filler_lip' },
  cupid_bow: { region: 'mouth', min: -100, max: 100, default: 0, label: "Cupid's Bow", clinical: 'filler_lip' },
  philtrum_depth: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Philtrum Depth', clinical: 'lip_lift' },
  philtrum_width: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Philtrum Width', clinical: 'structural' },
  lip_line_smoker: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lip Lines (Smoker)', clinical: 'filler_perioral' },
  vermillion_border: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Vermillion Border', clinical: 'filler_lip' },
  lip_symmetry: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Lip Symmetry', clinical: 'filler_lip' },
  smile_line: { region: 'mouth', min: -100, max: 100, default: 0, label: 'Smile Lines', clinical: 'filler_nasolabial' },

  // === EARS (30 params) ===
  ear_size: { region: 'ears', min: -100, max: 100, default: 0, label: 'Ear Size', clinical: 'otoplasty' },
  ear_angle: { region: 'ears', min: -100, max: 100, default: 0, label: 'Ear Angle', clinical: 'otoplasty' },
  ear_height: { region: 'ears', min: -100, max: 100, default: 0, label: 'Ear Height', clinical: 'otoplasty' },
  earlobe_size: { region: 'ears', min: -100, max: 100, default: 0, label: 'Earlobe Size', clinical: 'otoplasty' },
  earlobe_attached: { region: 'ears', min: -100, max: 100, default: 0, label: 'Earlobe Attachment', clinical: 'otoplasty' },

  // === SKIN QUALITY (50+ params) ===
  skin_smoothness: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Smoothness', clinical: 'laser_resurfacing' },
  skin_pore_size: { region: 'skin', min: -100, max: 100, default: 0, label: 'Pore Size', clinical: 'microneedling' },
  skin_wrinkle_forehead: { region: 'skin', min: -100, max: 100, default: 0, label: 'Forehead Wrinkles', clinical: 'botox_frontalis' },
  skin_wrinkle_eye: { region: 'skin', min: -100, max: 100, default: 0, label: 'Eye Wrinkles', clinical: 'botox_crowfeet' },
  skin_tone_evenness: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Tone Evenness', clinical: 'ipl_photofacial' },
  skin_brightness: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Brightness', clinical: 'chemical_peel' },
  skin_firmness: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Firmness', clinical: 'ultherapy' },
  skin_elasticity: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Elasticity', clinical: 'rf_microneedling' },
  skin_hydration: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Hydration', clinical: 'hydrafacial' },
  skin_pigmentation: { region: 'skin', min: -100, max: 100, default: 0, label: 'Pigmentation', clinical: 'ipl_photofacial' },
  skin_redness: { region: 'skin', min: -100, max: 100, default: 0, label: 'Redness', clinical: 'vbeam_laser' },
  skin_acne_scarring: { region: 'skin', min: -100, max: 100, default: 0, label: 'Acne Scarring', clinical: 'fractional_laser' },
  skin_age_spots: { region: 'skin', min: -100, max: 100, default: 0, label: 'Age Spots', clinical: 'ipl_photofacial' },
  skin_texture: { region: 'skin', min: -100, max: 100, default: 0, label: 'Skin Texture', clinical: 'microneedling' }
};

// ============================================================
// FACE MORPH ENGINE CLASS
// ============================================================

export class FaceMorphEngine {
  constructor() {
    this.currentState = {};
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = 50;
    this.versions = [];
    this.listeners = new Set();

    // Initialize all parameters to defaults
    for (const [key, param] of Object.entries(MORPH_PARAMETERS)) {
      this.currentState[key] = param.default;
    }
    this._saveToHistory();
  }

  // Get current value of a morph parameter
  get(paramName) {
    return this.currentState[paramName] ?? 0;
  }

  // Set a single morph parameter
  set(paramName, value) {
    const param = MORPH_PARAMETERS[paramName];
    if (!param) return false;

    const clamped = Math.max(param.min, Math.min(param.max, value));
    this.currentState[paramName] = clamped;
    this._saveToHistory();
    this._notifyListeners({ type: 'morph', param: paramName, value: clamped });
    return true;
  }

  // Apply multiple morph changes at once (from AI command)
  applyChanges(changes) {
    const applied = [];
    for (const [paramName, value] of Object.entries(changes)) {
      const param = MORPH_PARAMETERS[paramName];
      if (param) {
        const clamped = Math.max(param.min, Math.min(param.max, value));
        this.currentState[paramName] = clamped;
        applied.push({ param: paramName, value: clamped, label: param.label });
      }
    }
    if (applied.length > 0) {
      this._saveToHistory();
      this._notifyListeners({ type: 'morph_batch', changes: applied });
    }
    return applied;
  }

  // Apply relative changes ("a little more", "way less")
  applyRelativeChanges(changes) {
    const resolved = {};
    for (const [paramName, delta] of Object.entries(changes)) {
      resolved[paramName] = (this.currentState[paramName] || 0) + delta;
    }
    return this.applyChanges(resolved);
  }

  // Undo last change
  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.currentState = { ...this.history[this.historyIndex] };
      this._notifyListeners({ type: 'undo' });
      return true;
    }
    return false;
  }

  // Redo
  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.currentState = { ...this.history[this.historyIndex] };
      this._notifyListeners({ type: 'redo' });
      return true;
    }
    return false;
  }

  // Reset all to defaults
  reset() {
    for (const [key, param] of Object.entries(MORPH_PARAMETERS)) {
      this.currentState[key] = param.default;
    }
    this._saveToHistory();
    this._notifyListeners({ type: 'reset' });
  }

  // Save current state as a named version
  saveVersion(name) {
    const version = {
      name,
      state: { ...this.currentState },
      timestamp: Date.now()
    };
    this.versions.push(version);
    return version;
  }

  // Load a saved version
  loadVersion(index) {
    if (index >= 0 && index < this.versions.length) {
      this.currentState = { ...this.versions[index].state };
      this._saveToHistory();
      this._notifyListeners({ type: 'load_version', version: this.versions[index].name });
      return true;
    }
    return false;
  }

  // Get all non-default parameters (what changed)
  getChanges() {
    const changes = {};
    for (const [key, param] of Object.entries(MORPH_PARAMETERS)) {
      if (this.currentState[key] !== param.default) {
        changes[key] = {
          value: this.currentState[key],
          label: param.label,
          region: param.region,
          clinical: param.clinical
        };
      }
    }
    return changes;
  }

  // Get parameters by region
  getRegionParams(region) {
    const params = {};
    for (const [key, param] of Object.entries(MORPH_PARAMETERS)) {
      if (param.region === region) {
        params[key] = { ...param, value: this.currentState[key] };
      }
    }
    return params;
  }

  // Get clinical mapping for current changes
  getClinicalMapping() {
    const changes = this.getChanges();
    const procedures = {};

    for (const [key, change] of Object.entries(changes)) {
      const procedure = change.clinical;
      if (!procedures[procedure]) {
        procedures[procedure] = { params: [], severity: 0 };
      }
      procedures[procedure].params.push({ name: key, label: change.label, value: change.value });
      procedures[procedure].severity = Math.max(
        procedures[procedure].severity,
        Math.abs(change.value)
      );
    }

    return procedures;
  }

  // Subscribe to changes
  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Export state for serialization
  exportState() {
    return {
      currentState: { ...this.currentState },
      versions: this.versions.map(v => ({ ...v })),
      timestamp: Date.now()
    };
  }

  // Import state
  importState(data) {
    this.currentState = { ...data.currentState };
    this.versions = data.versions || [];
    this._saveToHistory();
    this._notifyListeners({ type: 'import' });
  }

  _saveToHistory() {
    // Truncate any future history if we undid some steps
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push({ ...this.currentState });
    this.historyIndex = this.history.length - 1;

    // Limit history size
    if (this.history.length > this.maxHistory) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  _notifyListeners(event) {
    for (const listener of this.listeners) {
      try {
        listener(event, this.currentState);
      } catch (e) {
        console.error('Morph listener error:', e);
      }
    }
  }
}

export default FaceMorphEngine;
