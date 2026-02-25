/**
 * AGENT 5: Medical Knowledge Advisor Agent
 * Maps visual morph changes to real clinical procedures
 * Provides feasibility, recovery timelines, and alternative approaches
 *
 * DISCLAIMER: All outputs include clear "not medical advice" statements
 */

const PROCEDURE_DATABASE = {
  rhinoplasty: {
    name: 'Rhinoplasty',
    type: 'surgical',
    description: 'Surgical reshaping of the nose structure',
    recovery: '1-2 weeks initial, 6-12 months final result',
    invasiveness: 'high',
    permanence: 'permanent',
    cost_range: '$5,000 - $15,000',
    alternatives: ['non_surgical_rhinoplasty'],
    maxMorphIntensity: 80,
    relatedParams: ['nose_bridge_width', 'nose_tip_width', 'nose_tip_rotation', 'nose_tip_refinement', 'nose_length', 'nostril_width', 'nostril_flare', 'nose_bridge_bump', 'nose_tip_projection']
  },
  non_surgical_rhinoplasty: {
    name: 'Non-Surgical Rhinoplasty (Liquid Nose Job)',
    type: 'injectable',
    description: 'Dermal filler injections to reshape nose contour',
    recovery: '0-2 days',
    invasiveness: 'low',
    permanence: '12-18 months',
    cost_range: '$800 - $2,500',
    alternatives: ['rhinoplasty'],
    maxMorphIntensity: 30,
    relatedParams: ['nose_bridge_height', 'nose_bridge_bump', 'nose_tip_rotation', 'nose_asymmetry']
  },
  filler_lip: {
    name: 'Lip Filler (Hyaluronic Acid)',
    type: 'injectable',
    description: 'HA filler injections for lip volume and shape',
    recovery: '1-3 days swelling',
    invasiveness: 'low',
    permanence: '6-12 months',
    cost_range: '$500 - $2,000',
    alternatives: ['lip_lift'],
    maxMorphIntensity: 40,
    relatedParams: ['lip_upper_volume', 'lip_lower_volume', 'lip_projection', 'vermillion_border', 'cupid_bow']
  },
  lip_lift: {
    name: 'Surgical Lip Lift',
    type: 'surgical',
    description: 'Surgical shortening of the space between nose and upper lip',
    recovery: '1-2 weeks',
    invasiveness: 'moderate',
    permanence: 'permanent',
    cost_range: '$3,000 - $6,000',
    alternatives: ['filler_lip'],
    maxMorphIntensity: 60,
    relatedParams: ['lip_upper_height', 'lip_corner_lift', 'philtrum_depth']
  },
  filler_cheek: {
    name: 'Cheek Filler',
    type: 'injectable',
    description: 'Dermal filler for cheek volume and contour',
    recovery: '1-3 days',
    invasiveness: 'low',
    permanence: '12-24 months',
    cost_range: '$800 - $3,000',
    alternatives: ['cheek_implant', 'fat_transfer'],
    maxMorphIntensity: 40,
    relatedParams: ['cheekbone_height', 'cheekbone_prominence', 'cheek_fullness', 'cheekbone_depth']
  },
  filler_jaw: {
    name: 'Jawline Filler',
    type: 'injectable',
    description: 'Dermal filler for jawline definition and contouring',
    recovery: '1-3 days',
    invasiveness: 'low',
    permanence: '12-18 months',
    cost_range: '$1,000 - $3,000',
    alternatives: ['jaw_implant'],
    maxMorphIntensity: 35,
    relatedParams: ['jawline_definition', 'jaw_angle', 'jaw_sharpness']
  },
  filler_chin: {
    name: 'Chin Filler',
    type: 'injectable',
    description: 'Dermal filler for chin projection and shaping',
    recovery: '1-3 days',
    invasiveness: 'low',
    permanence: '12-18 months',
    cost_range: '$600 - $2,000',
    alternatives: ['chin_implant'],
    maxMorphIntensity: 35,
    relatedParams: ['chin_projection', 'chin_depth', 'chin_point']
  },
  chin_implant: {
    name: 'Chin Implant (Genioplasty)',
    type: 'surgical',
    description: 'Silicone implant or bone advancement for chin augmentation',
    recovery: '1-2 weeks',
    invasiveness: 'high',
    permanence: 'permanent',
    cost_range: '$3,000 - $8,000',
    alternatives: ['filler_chin'],
    maxMorphIntensity: 70,
    relatedParams: ['chin_projection', 'chin_height', 'chin_width', 'chin_depth']
  },
  blepharoplasty: {
    name: 'Blepharoplasty (Eyelid Surgery)',
    type: 'surgical',
    description: 'Removal of excess skin/fat from upper or lower eyelids',
    recovery: '1-2 weeks',
    invasiveness: 'moderate',
    permanence: 'permanent (5-10 years)',
    cost_range: '$3,000 - $7,000',
    alternatives: ['filler_undereye'],
    maxMorphIntensity: 60,
    relatedParams: ['upper_eyelid_droop', 'upper_eyelid_fold', 'lower_eyelid_puff']
  },
  filler_undereye: {
    name: 'Under-Eye Filler',
    type: 'injectable',
    description: 'HA filler to fill tear troughs and reduce dark circles',
    recovery: '1-5 days',
    invasiveness: 'low',
    permanence: '9-12 months',
    cost_range: '$800 - $1,500',
    alternatives: ['blepharoplasty'],
    maxMorphIntensity: 30,
    relatedParams: ['tear_trough_depth', 'dark_circles', 'lower_eyelid_puff']
  },
  filler_nasolabial: {
    name: 'Nasolabial Fold Filler',
    type: 'injectable',
    description: 'Dermal filler to soften smile lines',
    recovery: '1-2 days',
    invasiveness: 'low',
    permanence: '9-15 months',
    cost_range: '$600 - $1,500',
    alternatives: ['facelift'],
    maxMorphIntensity: 35,
    relatedParams: ['nasolabial_fold', 'smile_line']
  },
  filler_temple: {
    name: 'Temple Filler',
    type: 'injectable',
    description: 'Filler to restore temple volume lost with aging',
    recovery: '1-2 days',
    invasiveness: 'low',
    permanence: '12-18 months',
    cost_range: '$800 - $1,500',
    alternatives: ['fat_transfer'],
    maxMorphIntensity: 30,
    relatedParams: ['temple_width', 'temple_depth']
  },
  botox_frontalis: {
    name: 'Botox - Forehead',
    type: 'injectable',
    description: 'Botulinum toxin to relax forehead muscles and reduce wrinkles',
    recovery: '0 days',
    invasiveness: 'minimal',
    permanence: '3-4 months',
    cost_range: '$200 - $600',
    alternatives: [],
    maxMorphIntensity: 40,
    relatedParams: ['skin_wrinkle_forehead', 'forehead_round']
  },
  botox_crowfeet: {
    name: "Botox - Crow's Feet",
    type: 'injectable',
    description: 'Botulinum toxin for eye area wrinkles',
    recovery: '0 days',
    invasiveness: 'minimal',
    permanence: '3-4 months',
    cost_range: '$200 - $500',
    alternatives: [],
    maxMorphIntensity: 35,
    relatedParams: ['crow_feet', 'skin_wrinkle_eye']
  },
  botox_glabella: {
    name: 'Botox - Glabella (11 Lines)',
    type: 'injectable',
    description: 'Botulinum toxin for frown lines between eyebrows',
    recovery: '0 days',
    invasiveness: 'minimal',
    permanence: '3-4 months',
    cost_range: '$200 - $500',
    alternatives: [],
    maxMorphIntensity: 40,
    relatedParams: ['glabella_lines']
  },
  botox_masseter: {
    name: 'Botox - Masseter (Face Slimming)',
    type: 'injectable',
    description: 'Botulinum toxin to slim the jawline by relaxing masseter muscles',
    recovery: '0 days',
    invasiveness: 'minimal',
    permanence: '4-6 months',
    cost_range: '$400 - $1,200',
    alternatives: ['buccal_fat'],
    maxMorphIntensity: 35,
    relatedParams: ['jaw_width', 'face_taper']
  },
  botox_brow: {
    name: 'Botox - Brow Lift',
    type: 'injectable',
    description: 'Botulinum toxin to subtly lift the brow',
    recovery: '0 days',
    invasiveness: 'minimal',
    permanence: '3-4 months',
    cost_range: '$200 - $500',
    alternatives: ['brow_lift'],
    maxMorphIntensity: 25,
    relatedParams: ['brow_height', 'brow_tilt']
  },
  botox_dao: {
    name: 'Botox - DAO (Lip Corner Lift)',
    type: 'injectable',
    description: 'Botulinum toxin to lift downturned mouth corners',
    recovery: '0 days',
    invasiveness: 'minimal',
    permanence: '3-4 months',
    cost_range: '$200 - $400',
    alternatives: ['filler_marionette'],
    maxMorphIntensity: 20,
    relatedParams: ['lip_corner_lift']
  },
  brow_lift: {
    name: 'Brow Lift (Forehead Lift)',
    type: 'surgical',
    description: 'Surgical lifting of the brow and forehead area',
    recovery: '2-3 weeks',
    invasiveness: 'high',
    permanence: 'permanent (5-10 years)',
    cost_range: '$5,000 - $12,000',
    alternatives: ['botox_brow', 'filler_temple'],
    maxMorphIntensity: 70,
    relatedParams: ['brow_height', 'brow_arch', 'forehead_height']
  },
  facelift: {
    name: 'Facelift (Rhytidectomy)',
    type: 'surgical',
    description: 'Surgical lifting and tightening of facial skin and tissues',
    recovery: '2-4 weeks',
    invasiveness: 'high',
    permanence: 'permanent (7-10 years)',
    cost_range: '$8,000 - $25,000',
    alternatives: ['thread_lift', 'ultherapy'],
    maxMorphIntensity: 80,
    relatedParams: ['jowl_fullness', 'nasolabial_fold', 'jawline_definition', 'skin_firmness', 'neck_definition']
  },
  kybella: {
    name: 'Kybella (Deoxycholic Acid)',
    type: 'injectable',
    description: 'Injection to dissolve fat under the chin',
    recovery: '3-5 days swelling',
    invasiveness: 'low',
    permanence: 'permanent',
    cost_range: '$1,200 - $1,800 per session',
    alternatives: ['liposuction_chin'],
    maxMorphIntensity: 40,
    relatedParams: ['double_chin']
  },
  buccal_fat: {
    name: 'Buccal Fat Removal',
    type: 'surgical',
    description: 'Removal of buccal fat pads to slim the face',
    recovery: '1-2 weeks',
    invasiveness: 'moderate',
    permanence: 'permanent',
    cost_range: '$3,000 - $8,000',
    alternatives: ['botox_masseter'],
    maxMorphIntensity: 50,
    relatedParams: ['cheek_hollow', 'face_taper']
  },
  microneedling: {
    name: 'Microneedling',
    type: 'treatment',
    description: 'Controlled micro-injuries to stimulate collagen production',
    recovery: '1-3 days',
    invasiveness: 'minimal',
    permanence: 'cumulative (series of treatments)',
    cost_range: '$200 - $700 per session',
    alternatives: ['fractional_laser'],
    maxMorphIntensity: 30,
    relatedParams: ['skin_smoothness', 'skin_pore_size', 'skin_texture', 'skin_acne_scarring']
  },
  laser_resurfacing: {
    name: 'Laser Resurfacing',
    type: 'treatment',
    description: 'Laser treatment to improve skin texture and tone',
    recovery: '5-14 days',
    invasiveness: 'moderate',
    permanence: '1-3 years',
    cost_range: '$1,000 - $5,000',
    alternatives: ['chemical_peel', 'microneedling'],
    maxMorphIntensity: 50,
    relatedParams: ['skin_smoothness', 'skin_texture', 'skin_tone_evenness']
  },
  chemical_peel: {
    name: 'Chemical Peel',
    type: 'treatment',
    description: 'Chemical solution to remove damaged skin layers',
    recovery: '3-14 days (varies by depth)',
    invasiveness: 'low-moderate',
    permanence: '3-6 months (superficial), longer (deep)',
    cost_range: '$150 - $3,000',
    alternatives: ['laser_resurfacing'],
    maxMorphIntensity: 35,
    relatedParams: ['skin_brightness', 'skin_tone_evenness', 'skin_smoothness']
  },
  ultherapy: {
    name: 'Ultherapy (Ultrasound Skin Tightening)',
    type: 'treatment',
    description: 'Focused ultrasound to lift and tighten skin',
    recovery: '0-1 days',
    invasiveness: 'minimal',
    permanence: '1-2 years',
    cost_range: '$2,000 - $5,000',
    alternatives: ['facelift', 'rf_microneedling'],
    maxMorphIntensity: 30,
    relatedParams: ['skin_firmness', 'jowl_fullness', 'neck_definition']
  },
  ipl_photofacial: {
    name: 'IPL Photofacial',
    type: 'treatment',
    description: 'Intense pulsed light for pigmentation and redness',
    recovery: '1-3 days',
    invasiveness: 'minimal',
    permanence: '6-12 months (with maintenance)',
    cost_range: '$300 - $600 per session',
    alternatives: ['chemical_peel'],
    maxMorphIntensity: 30,
    relatedParams: ['skin_tone_evenness', 'skin_pigmentation', 'skin_redness', 'skin_age_spots']
  },
  otoplasty: {
    name: 'Otoplasty (Ear Surgery)',
    type: 'surgical',
    description: 'Surgical reshaping or repositioning of ears',
    recovery: '1-2 weeks',
    invasiveness: 'moderate',
    permanence: 'permanent',
    cost_range: '$3,000 - $7,000',
    alternatives: [],
    maxMorphIntensity: 70,
    relatedParams: ['ear_size', 'ear_angle', 'earlobe_size']
  }
};

export class MedicalAdvisorAgent {
  constructor() {
    this.disclaimer = '⚠️ This is an AI-generated visualization tool only — not medical advice. All treatment decisions must be made with a qualified medical professional.';
  }

  async analyze(query, clinicalMapping) {
    const recommendations = [];
    const proceduresSuggested = new Set();

    // Map current morph changes to procedures
    for (const [procedureKey, data] of Object.entries(clinicalMapping)) {
      const procedure = PROCEDURE_DATABASE[procedureKey];
      if (procedure) {
        const feasibility = this._assessFeasibility(data, procedure);
        recommendations.push({
          procedure: procedure.name,
          type: procedure.type,
          feasibility: feasibility.score,
          feasibilityLabel: feasibility.label,
          description: procedure.description,
          recovery: procedure.recovery,
          permanence: procedure.permanence,
          costRange: procedure.cost_range,
          relatedChanges: data.params.map(p => p.label),
          alternatives: procedure.alternatives
            .map(a => PROCEDURE_DATABASE[a]?.name)
            .filter(Boolean),
          notes: feasibility.notes
        });
        proceduresSuggested.add(procedureKey);
      }
    }

    // Sort by invasiveness (least invasive first)
    const invasivenessOrder = { 'minimal': 0, 'low': 1, 'moderate': 2, 'high': 3 };
    recommendations.sort((a, b) =>
      (invasivenessOrder[a.type === 'injectable' ? 'low' : a.type === 'treatment' ? 'minimal' : 'high'] || 0) -
      (invasivenessOrder[b.type === 'injectable' ? 'low' : b.type === 'treatment' ? 'minimal' : 'high'] || 0)
    );

    // Generate natural language response
    const response = this._generateResponse(query, recommendations);

    return {
      response,
      recommendations,
      disclaimer: this.disclaimer,
      procedureCount: recommendations.length
    };
  }

  _assessFeasibility(morphData, procedure) {
    const maxIntensity = Math.max(...morphData.params.map(p => Math.abs(p.value)));

    if (maxIntensity <= procedure.maxMorphIntensity * 0.5) {
      return { score: 0.95, label: 'Highly achievable', notes: 'Well within typical results' };
    }
    if (maxIntensity <= procedure.maxMorphIntensity * 0.75) {
      return { score: 0.8, label: 'Achievable', notes: 'Consistent with good outcomes' };
    }
    if (maxIntensity <= procedure.maxMorphIntensity) {
      return { score: 0.6, label: 'Potentially achievable', notes: 'At the upper range of typical results' };
    }
    return { score: 0.3, label: 'May exceed realistic outcomes', notes: 'The desired change may be more dramatic than typical results allow' };
  }

  _generateResponse(query, recommendations) {
    if (recommendations.length === 0) {
      return 'No specific procedures have been identified for the current changes. Try adjusting some facial features first, and I can suggest relevant procedures.\n\n' + this.disclaimer;
    }

    let response = '';

    // Group by type
    const injectables = recommendations.filter(r => r.type === 'injectable');
    const treatments = recommendations.filter(r => r.type === 'treatment');
    const surgical = recommendations.filter(r => r.type === 'surgical');

    if (injectables.length > 0) {
      response += '💉 **Injectable Options:**\n';
      for (const rec of injectables) {
        response += `• **${rec.procedure}** — ${rec.feasibilityLabel} (${rec.permanence})\n  Recovery: ${rec.recovery} | ${rec.costRange}\n`;
      }
      response += '\n';
    }

    if (treatments.length > 0) {
      response += '✨ **Treatment Options:**\n';
      for (const rec of treatments) {
        response += `• **${rec.procedure}** — ${rec.feasibilityLabel} (${rec.permanence})\n  Recovery: ${rec.recovery} | ${rec.costRange}\n`;
      }
      response += '\n';
    }

    if (surgical.length > 0) {
      response += '🔧 **Surgical Options:**\n';
      for (const rec of surgical) {
        response += `• **${rec.procedure}** — ${rec.feasibilityLabel} (${rec.permanence})\n  Recovery: ${rec.recovery} | ${rec.costRange}\n`;
      }
      response += '\n';
    }

    response += '\n' + this.disclaimer;
    return response;
  }

  getProcedureInfo(procedureKey) {
    return PROCEDURE_DATABASE[procedureKey] || null;
  }

  getAllProcedures() {
    return Object.entries(PROCEDURE_DATABASE).map(([key, proc]) => ({
      key,
      name: proc.name,
      type: proc.type,
      invasiveness: proc.invasiveness
    }));
  }
}

export default MedicalAdvisorAgent;
