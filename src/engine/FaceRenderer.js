/**
 * 3D Face Renderer - Three.js based real-time face visualization
 * Generates a parametric 3D face and applies morph deformations
 */

import * as THREE from 'three';

export class FaceRenderer {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.faceMesh = null;
    this.originalPositions = null;
    this.lights = [];
    this.isAnimating = false;
    this.currentRotation = { x: 0, y: 0 };
    this.targetRotation = { x: 0, y: 0 };
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.comparisonMode = false;
    this.originalMesh = null;
    this.morphState = {};
    this.expressionState = {};
    this.expressionAnimation = null;
  }

  init() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a2e);

    // Camera
    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 4);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    // Lighting — clinical/studio setup
    this._setupLighting();

    // Create parametric face
    this._createFace();

    // Mouse controls
    this._setupControls();

    // Resize handler
    window.addEventListener('resize', () => this._onResize());

    // Start render loop
    this.isAnimating = true;
    this._animate();
  }

  _setupLighting() {
    // Key light (main)
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.8);
    keyLight.position.set(2, 3, 4);
    keyLight.castShadow = true;
    this.scene.add(keyLight);
    this.lights.push(keyLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0xe6f0ff, 0.8);
    fillLight.position.set(-3, 1, 3);
    this.scene.add(fillLight);
    this.lights.push(fillLight);

    // Rim light
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(0, 2, -3);
    this.scene.add(rimLight);
    this.lights.push(rimLight);

    // Ambient
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambient);

    // Environment sphere for reflections
    const envGeom = new THREE.SphereGeometry(20, 32, 32);
    const envMat = new THREE.MeshBasicMaterial({
      color: 0x1a1a2e,
      side: THREE.BackSide
    });
    this.scene.add(new THREE.Mesh(envGeom, envMat));
  }

  _createFace() {
    // Build a parametric face using subdivision and careful vertex placement
    // This creates a stylized but recognizable human face geometry
    const geometry = this._buildFaceGeometry();

    // Skin material with subsurface scattering approximation
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xe8b89d,
      roughness: 0.55,
      metalness: 0.02,
      clearcoat: 0.05,
      clearcoatRoughness: 0.8,
      sheen: 0.3,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0xffccaa),
      thickness: 0.5,
      transmission: 0.02,
      side: THREE.DoubleSide
    });

    this.faceMesh = new THREE.Mesh(geometry, material);
    this.faceMesh.castShadow = true;
    this.faceMesh.receiveShadow = true;
    this.scene.add(this.faceMesh);

    // Store original positions for morphing
    this.originalPositions = new Float32Array(geometry.attributes.position.array);
  }

  _buildFaceGeometry() {
    // Create a detailed face using SphereGeometry as base, then deform
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const positions = geometry.attributes.position.array;
    const normals = geometry.attributes.normal.array;

    for (let i = 0; i < positions.length; i += 3) {
      let x = positions[i];
      let y = positions[i + 1];
      let z = positions[i + 2];

      // Only modify front-facing vertices (face side)
      const isFront = z > -0.2;

      // Flatten the face front
      if (z > 0.7) z = 0.7 + (z - 0.7) * 0.3;

      // Skull shape — slightly elongated vertically
      y *= 1.15;
      x *= 0.92;

      // Forehead — slightly flat and wide
      if (y > 0.4 && isFront) {
        z += 0.08 * Math.max(0, y - 0.4);
      }

      // Eye sockets
      const eyeL = Math.sqrt((x + 0.32) ** 2 + (y - 0.18) ** 2);
      const eyeR = Math.sqrt((x - 0.32) ** 2 + (y - 0.18) ** 2);
      if (eyeL < 0.18 && isFront) {
        z -= 0.12 * (1 - eyeL / 0.18);
      }
      if (eyeR < 0.18 && isFront) {
        z -= 0.12 * (1 - eyeR / 0.18);
      }

      // Eyebrow ridge
      if (y > 0.25 && y < 0.4 && Math.abs(x) > 0.15 && Math.abs(x) < 0.55 && isFront) {
        z += 0.04 * Math.sin(((y - 0.25) / 0.15) * Math.PI);
      }

      // Nose
      const noseDist = Math.sqrt(x * x + (y + 0.05) ** 2);
      if (noseDist < 0.15 && y > -0.25 && y < 0.15 && isFront) {
        const noseProfile = Math.max(0, 1 - noseDist / 0.15);
        z += 0.25 * noseProfile;
        // Nose bridge
        if (Math.abs(x) < 0.06 && y > -0.05) {
          z += 0.1 * (1 - Math.abs(x) / 0.06) * Math.max(0, (y + 0.05) / 0.2);
        }
      }
      // Nose tip
      const tipDist = Math.sqrt(x * x + (y + 0.15) ** 2);
      if (tipDist < 0.1 && isFront) {
        z += 0.15 * (1 - tipDist / 0.1);
      }
      // Nostrils
      const nostrilL = Math.sqrt((x + 0.08) ** 2 + (y + 0.22) ** 2);
      const nostrilR = Math.sqrt((x - 0.08) ** 2 + (y + 0.22) ** 2);
      if (nostrilL < 0.05 && isFront) z -= 0.03;
      if (nostrilR < 0.05 && isFront) z -= 0.03;

      // Cheekbones
      const cheekL = Math.sqrt((x + 0.55) ** 2 + (y - 0.0) ** 2);
      const cheekR = Math.sqrt((x - 0.55) ** 2 + (y - 0.0) ** 2);
      if (cheekL < 0.3 && isFront) z += 0.06 * (1 - cheekL / 0.3);
      if (cheekR < 0.3 && isFront) z += 0.06 * (1 - cheekR / 0.3);

      // Lips / Mouth
      if (Math.abs(x) < 0.25 && y > -0.42 && y < -0.28 && isFront) {
        const lipCenter = Math.abs(y + 0.35) / 0.07;
        const lipWidth = 1 - Math.abs(x) / 0.25;
        // Upper lip
        if (y > -0.35) {
          z += 0.06 * (1 - lipCenter) * lipWidth;
          // Cupid's bow
          if (Math.abs(x) < 0.08) {
            z += 0.02 * (1 - Math.abs(x) / 0.08);
            y -= 0.01 * (1 - Math.abs(x) / 0.08);
          }
        }
        // Lower lip
        if (y <= -0.35) {
          z += 0.07 * (1 - lipCenter) * lipWidth;
        }
        // Lip crease
        if (Math.abs(y + 0.35) < 0.01) {
          z -= 0.02 * lipWidth;
        }
      }

      // Philtrum (groove above upper lip)
      if (Math.abs(x) < 0.04 && y > -0.28 && y < -0.15 && isFront) {
        z -= 0.02 * (1 - Math.abs(x) / 0.04);
      }

      // Chin
      if (y < -0.5 && y > -0.85 && isFront) {
        const chinDist = Math.sqrt(x * x + (y + 0.65) ** 2);
        if (chinDist < 0.2) {
          z += 0.1 * (1 - chinDist / 0.2);
        }
      }

      // Jaw
      if (y < -0.3 && y > -0.7 && isFront) {
        const jawFactor = Math.max(0, (Math.abs(x) - 0.3) / 0.5);
        z -= 0.05 * jawFactor;
      }

      // Ears (simplified bumps)
      const earY = y - 0.05;
      if (Math.abs(x) > 0.82 && Math.abs(earY) < 0.2 && z < 0.1) {
        const earDist = Math.abs(earY) / 0.2;
        const earOut = 0.12 * (1 - earDist);
        if (x > 0) positions[i] += earOut;
        else positions[i] -= earOut;
      }

      // Neck taper
      if (y < -0.75) {
        const neckFactor = Math.max(0, (-0.75 - y) / 0.4);
        x *= (1 - 0.3 * neckFactor);
        z *= (1 - 0.2 * neckFactor);
      }

      positions[i] = x;
      positions[i + 1] = y;
      positions[i + 2] = z;
    }

    geometry.computeVertexNormals();
    return geometry;
  }

  applyMorphState(morphState) {
    this.morphState = morphState;
    if (!this.faceMesh || !this.originalPositions) return;

    const positions = this.faceMesh.geometry.attributes.position.array;
    const orig = this.originalPositions;

    // Reset to original
    for (let i = 0; i < positions.length; i++) {
      positions[i] = orig[i];
    }

    // Apply each morph parameter as vertex displacement
    for (let vi = 0; vi < positions.length; vi += 3) {
      let dx = 0, dy = 0, dz = 0;
      const x = orig[vi], y = orig[vi + 1], z = orig[vi + 2];
      const isFront = z > -0.2;

      if (!isFront) continue;

      // === NOSE MORPHS ===
      const noseDist = Math.sqrt(x * x + (y + 0.05) ** 2);
      if (noseDist < 0.3) {
        const noseInfluence = Math.max(0, 1 - noseDist / 0.3);
        dx += (morphState.nose_width || 0) / 100 * 0.15 * noseInfluence * Math.sign(x);
        dx += (morphState.nose_bridge_width || 0) / 100 * 0.1 * noseInfluence * Math.sign(x) * (y > -0.1 ? 1 : 0.3);
        dy += (morphState.nose_length || 0) / 100 * 0.1 * noseInfluence * (y < 0 ? -1 : 0);
        dz += (morphState.nose_height || 0) / 100 * 0.12 * noseInfluence;
        dz += (morphState.nose_bridge_height || 0) / 100 * 0.1 * noseInfluence * (y > -0.1 ? 1 : 0.3);
        dz -= (morphState.nose_bridge_bump || 0) / 100 * 0.08 * noseInfluence * (y > 0 && y < 0.15 ? 1 : 0);

        // Tip
        const tipDist = Math.sqrt(x * x + (y + 0.15) ** 2);
        if (tipDist < 0.12) {
          const tipInf = 1 - tipDist / 0.12;
          dx += (morphState.nose_tip_width || 0) / 100 * 0.08 * tipInf * Math.sign(x);
          dz += (morphState.nose_tip_projection || 0) / 100 * 0.12 * tipInf;
          dy += (morphState.nose_tip_rotation || 0) / 100 * 0.05 * tipInf;
          dz += (morphState.nose_tip_refinement || 0) / 100 * 0.05 * tipInf;
        }

        // Nostrils
        const nostrilL = Math.sqrt((x + 0.08) ** 2 + (y + 0.22) ** 2);
        const nostrilR = Math.sqrt((x - 0.08) ** 2 + (y + 0.22) ** 2);
        if (nostrilL < 0.08 || nostrilR < 0.08) {
          dx += (morphState.nostril_width || 0) / 100 * 0.06 * Math.sign(x);
          dx += (morphState.nostril_flare || 0) / 100 * 0.05 * Math.sign(x);
        }
      }

      // === JAW & CHIN MORPHS ===
      if (y < -0.3) {
        const jawInf = Math.max(0, Math.min(1, (-0.3 - y) / 0.5));
        dx += (morphState.jaw_width || 0) / 100 * 0.15 * jawInf * Math.sign(x);
        dx += (morphState.jaw_sharpness || 0) / 100 * 0.08 * jawInf * Math.sign(x);
        dz += (morphState.jawline_definition || 0) / 100 * 0.06 * jawInf;

        // Chin
        const chinDist = Math.sqrt(x * x + (y + 0.65) ** 2);
        if (chinDist < 0.25) {
          const chinInf = 1 - chinDist / 0.25;
          dz += (morphState.chin_projection || 0) / 100 * 0.15 * chinInf;
          dz += (morphState.chin_depth || 0) / 100 * 0.1 * chinInf;
          dy -= (morphState.chin_height || 0) / 100 * 0.1 * chinInf;
          dx += (morphState.chin_width || 0) / 100 * 0.08 * chinInf * Math.sign(x);
        }

        // Jowl
        if (Math.abs(x) > 0.25 && y > -0.6) {
          dz -= (morphState.jowl_fullness || 0) / 100 * 0.06;
          dy += (morphState.jowl_fullness || 0) / 100 * 0.03;
        }

        // Double chin
        if (y < -0.6 && Math.abs(x) < 0.2) {
          dz -= (morphState.double_chin || 0) / 100 * 0.08;
          dy -= (morphState.double_chin || 0) / 100 * 0.04;
        }
      }

      // === CHEEK MORPHS ===
      const cheekL = Math.sqrt((x + 0.5) ** 2 + (y - 0.0) ** 2);
      const cheekR = Math.sqrt((x - 0.5) ** 2 + (y - 0.0) ** 2);
      const cheekDist = Math.min(cheekL, cheekR);
      if (cheekDist < 0.35) {
        const cheekInf = 1 - cheekDist / 0.35;
        dz += (morphState.cheekbone_prominence || 0) / 100 * 0.1 * cheekInf;
        dy += (morphState.cheekbone_height || 0) / 100 * 0.06 * cheekInf;
        dx += (morphState.cheekbone_width || 0) / 100 * 0.08 * cheekInf * Math.sign(x);
        dz += (morphState.cheek_fullness || 0) / 100 * 0.08 * cheekInf;
        dz -= (morphState.cheek_hollow || 0) / 100 * 0.06 * cheekInf;
      }

      // Nasolabial fold area
      const nlL = Math.sqrt((x + 0.18) ** 2 + (y + 0.2) ** 2);
      const nlR = Math.sqrt((x - 0.18) ** 2 + (y + 0.2) ** 2);
      if (nlL < 0.12 || nlR < 0.12) {
        dz -= (morphState.nasolabial_fold || 0) / 100 * 0.04;
      }

      // === EYE MORPHS ===
      const eyeLDist = Math.sqrt((x + 0.32) ** 2 + (y - 0.18) ** 2);
      const eyeRDist = Math.sqrt((x - 0.32) ** 2 + (y - 0.18) ** 2);
      const eyeDist = Math.min(eyeLDist, eyeRDist);

      if (eyeDist < 0.22) {
        const eyeInf = 1 - eyeDist / 0.22;
        const scale = (morphState.eye_size || 0) / 100 * 0.08;
        dx += scale * eyeInf * (x > 0 ? 1 : -1);
        dy += scale * eyeInf * (y > 0.18 ? 1 : -1);
        dz -= (morphState.eye_depth || 0) / 100 * 0.06 * eyeInf;
        dz -= (morphState.tear_trough_depth || 0) / 100 * 0.05 * eyeInf * (y < 0.15 ? 1 : 0);
        dz -= (morphState.lower_eyelid_puff || 0) / 100 * 0.04 * eyeInf * (y < 0.15 ? 1 : 0);
      }

      // Brows
      if (y > 0.25 && y < 0.45 && Math.abs(x) > 0.12 && Math.abs(x) < 0.55) {
        const browInf = Math.sin(((y - 0.25) / 0.2) * Math.PI);
        dy += (morphState.brow_height || 0) / 100 * 0.08 * browInf;
        dz += (morphState.brow_arch || 0) / 100 * 0.04 * browInf;
      }

      // === LIP / MOUTH MORPHS ===
      if (Math.abs(x) < 0.3 && y > -0.45 && y < -0.25) {
        const lipInf = 1 - Math.abs(y + 0.35) / 0.1;
        const lipWidth = 1 - Math.abs(x) / 0.3;
        if (lipInf > 0 && lipWidth > 0) {
          const inf = lipInf * lipWidth;
          // Upper lip
          if (y > -0.35) {
            dz += (morphState.lip_upper_volume || 0) / 100 * 0.08 * inf;
            dy -= (morphState.lip_upper_height || 0) / 100 * 0.04 * inf;
          }
          // Lower lip
          if (y <= -0.35) {
            dz += (morphState.lip_lower_volume || 0) / 100 * 0.08 * inf;
            dy += (morphState.lip_lower_height || 0) / 100 * 0.03 * inf;
          }
          dz += (morphState.lip_projection || 0) / 100 * 0.06 * inf;

          // Lip corners
          if (Math.abs(x) > 0.18) {
            dy += (morphState.lip_corner_lift || 0) / 100 * 0.04 * lipWidth;
          }
          dx += (morphState.mouth_width || 0) / 100 * 0.06 * Math.sign(x) * inf;
        }
      }

      // === FOREHEAD MORPHS ===
      if (y > 0.4) {
        const fhInf = Math.min(1, (y - 0.4) / 0.5);
        dy += (morphState.forehead_height || 0) / 100 * 0.1 * fhInf;
        dx += (morphState.forehead_width || 0) / 100 * 0.06 * fhInf * Math.sign(x);
        dz += (morphState.forehead_depth || 0) / 100 * 0.06 * fhInf;
        dz += (morphState.forehead_round || 0) / 100 * 0.05 * fhInf;
      }

      // === GLOBAL HEAD MORPHS ===
      dx += (morphState.head_width || 0) / 100 * 0.08 * Math.sign(x);
      dy += (morphState.head_height || 0) / 100 * 0.06 * Math.sign(y);

      // === SKIN MORPHS (affect material, not geometry) — handled in updateSkinMaterial ===

      // Apply displacements
      positions[vi] += dx;
      positions[vi + 1] += dy;
      positions[vi + 2] += dz;
    }

    this.faceMesh.geometry.attributes.position.needsUpdate = true;
    this.faceMesh.geometry.computeVertexNormals();

    // Update skin material properties
    this._updateSkinMaterial(morphState);
  }

  _updateSkinMaterial(morphState) {
    if (!this.faceMesh) return;
    const mat = this.faceMesh.material;

    // Skin smoothness affects roughness
    const smoothness = (morphState.skin_smoothness || 0) / 100;
    mat.roughness = Math.max(0.3, 0.55 - smoothness * 0.2);

    // Skin brightness affects color
    const brightness = (morphState.skin_brightness || 0) / 100;
    const baseColor = new THREE.Color(0xe8b89d);
    baseColor.offsetHSL(0, 0, brightness * 0.1);
    mat.color = baseColor;

    // Skin firmness affects sheen
    const firmness = (morphState.skin_firmness || 0) / 100;
    mat.sheen = 0.3 + firmness * 0.3;

    // Hydration affects clearcoat
    const hydration = (morphState.skin_hydration || 0) / 100;
    mat.clearcoat = 0.05 + hydration * 0.15;

    mat.needsUpdate = true;
  }

  setCameraView(view) {
    const views = {
      'front': { x: 0, y: 0 },
      'profile': { x: 0, y: Math.PI / 2 },
      'profile-left': { x: 0, y: -Math.PI / 2 },
      'three-quarter': { x: 0, y: Math.PI / 5 },
      'below': { x: Math.PI / 8, y: 0 },
      'above': { x: -Math.PI / 8, y: 0 }
    };
    const target = views[view] || views['front'];
    this.targetRotation = { ...target };
  }

  setComparisonMode(enabled) {
    this.comparisonMode = enabled;
    if (enabled && !this.originalMesh) {
      // Clone the current mesh at its original state
      const geo = this._buildFaceGeometry();
      const mat = this.faceMesh.material.clone();
      mat.color = new THREE.Color(0xcccccc);
      mat.opacity = 0.4;
      mat.transparent = true;
      this.originalMesh = new THREE.Mesh(geo, mat);
      this.originalMesh.position.x = -0.0;
      this.scene.add(this.originalMesh);
    } else if (!enabled && this.originalMesh) {
      this.scene.remove(this.originalMesh);
      this.originalMesh.geometry.dispose();
      this.originalMesh.material.dispose();
      this.originalMesh = null;
    }
  }

  playExpression(expressionData) {
    if (this.expressionAnimation) {
      cancelAnimationFrame(this.expressionAnimation);
    }

    if (expressionData.sequence) {
      this._playExpressionSequence(expressionData);
    } else {
      this._playExpressionSingle(expressionData);
    }
  }

  _playExpressionSingle(expr) {
    const startTime = performance.now();
    const duration = expr.duration || 2000;
    const easeIn = expr.easeIn || 400;
    const easeOut = expr.easeOut || 600;

    const animate = () => {
      const elapsed = performance.now() - startTime;
      let t;

      if (elapsed < easeIn) {
        t = elapsed / easeIn;
        t = t * t; // ease in quadratic
      } else if (elapsed > duration - easeOut) {
        t = (duration - elapsed) / easeOut;
        t = t * t;
      } else {
        t = 1;
      }

      t = Math.max(0, Math.min(1, t));
      this.expressionState = {};
      for (const [key, value] of Object.entries(expr.blendshapes || {})) {
        this.expressionState[key] = value * t;
      }

      if (elapsed < duration) {
        this.expressionAnimation = requestAnimationFrame(animate);
      } else {
        this.expressionState = {};
      }
    };

    this.expressionAnimation = requestAnimationFrame(animate);
  }

  _playExpressionSequence(expr) {
    const sequence = expr.sequence;
    const stepDuration = expr.duration / sequence.length;
    let step = 0;
    const startTime = performance.now();

    const animate = () => {
      const elapsed = performance.now() - startTime;
      step = Math.min(Math.floor(elapsed / stepDuration), sequence.length - 1);

      const stepProgress = (elapsed % stepDuration) / stepDuration;
      const current = sequence[step];
      const next = sequence[(step + 1) % sequence.length];

      this.expressionState = {};
      for (const key of new Set([...Object.keys(current), ...Object.keys(next || {})])) {
        const from = current[key] || 0;
        const to = (next || current)[key] || 0;
        this.expressionState[key] = from + (to - from) * stepProgress;
      }

      if (elapsed < expr.duration || expr.loop) {
        this.expressionAnimation = requestAnimationFrame(animate);
      } else {
        this.expressionState = {};
      }
    };

    this.expressionAnimation = requestAnimationFrame(animate);
  }

  _setupControls() {
    const el = this.renderer.domElement;

    el.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    el.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.targetRotation.y += dx * 0.005;
      this.targetRotation.x += dy * 0.005;
      this.targetRotation.x = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.targetRotation.x));
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    el.addEventListener('mouseup', () => { this.isDragging = false; });
    el.addEventListener('mouseleave', () => { this.isDragging = false; });

    // Touch support
    el.addEventListener('touchstart', (e) => {
      this.isDragging = true;
      this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });
    el.addEventListener('touchmove', (e) => {
      if (!this.isDragging) return;
      const dx = e.touches[0].clientX - this.lastMouse.x;
      const dy = e.touches[0].clientY - this.lastMouse.y;
      this.targetRotation.y += dx * 0.005;
      this.targetRotation.x += dy * 0.005;
      this.targetRotation.x = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.targetRotation.x));
      this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      e.preventDefault();
    });
    el.addEventListener('touchend', () => { this.isDragging = false; });

    // Zoom
    el.addEventListener('wheel', (e) => {
      this.camera.position.z = Math.max(2, Math.min(8, this.camera.position.z + e.deltaY * 0.005));
      e.preventDefault();
    }, { passive: false });
  }

  _animate() {
    if (!this.isAnimating) return;
    requestAnimationFrame(() => this._animate());

    // Smooth rotation
    this.currentRotation.x += (this.targetRotation.x - this.currentRotation.x) * 0.08;
    this.currentRotation.y += (this.targetRotation.y - this.currentRotation.y) * 0.08;

    if (this.faceMesh) {
      this.faceMesh.rotation.x = this.currentRotation.x;
      this.faceMesh.rotation.y = this.currentRotation.y;
    }
    if (this.originalMesh) {
      this.originalMesh.rotation.x = this.currentRotation.x;
      this.originalMesh.rotation.y = this.currentRotation.y;
    }

    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  destroy() {
    this.isAnimating = false;
    if (this.expressionAnimation) cancelAnimationFrame(this.expressionAnimation);
    if (this.renderer) {
      this.renderer.dispose();
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export default FaceRenderer;
