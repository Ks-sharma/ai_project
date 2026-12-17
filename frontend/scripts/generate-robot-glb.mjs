import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf
          if (typeof this.onloadend === 'function') this.onloadend()
          if (typeof this.onload === 'function') this.onload()
        })
        .catch((err) => {
          this.error = err
          if (typeof this.onerror === 'function') this.onerror(err)
        })
    }
    readAsDataURL(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64')
          this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`
          if (typeof this.onloadend === 'function') this.onloadend()
          if (typeof this.onload === 'function') this.onload()
        })
        .catch((err) => {
          this.error = err
          if (typeof this.onerror === 'function') this.onerror(err)
        })
    }
  }
}

function makeEulerTrack(nodeName, times, eulers) {
  const values = []
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  for (const [rx, ry, rz] of eulers) {
    e.set(rx, ry, rz, 'XYZ')
    q.setFromEuler(e)
    values.push(q.x, q.y, q.z, q.w)
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values)
}

function makePosTrack(nodeName, times, positions) {
  return new THREE.VectorKeyframeTrack(
    `${nodeName}.position`,
    times,
    positions.flat()
  )
}

function makeScaleTrack(nodeName, times, scales) {
  return new THREE.VectorKeyframeTrack(
    `${nodeName}.scale`,
    times,
    scales.flat()
  )
}

/**
 * Builds a smooth rounded tube with spherical end-caps along a 3D curve
 * so visor facial strokes look clean and anti-aliased without z-fighting.
 */
function createSmoothStroke(points, radius, material) {
  const group = new THREE.Group()
  const curve = new THREE.CatmullRomCurve3(points)
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 24, radius, 12, false),
    material
  )
  group.add(tube)

  const capGeo = new THREE.SphereGeometry(radius, 12, 10)
  const startCap = new THREE.Mesh(capGeo, material)
  startCap.position.copy(points[0])
  const endCap = new THREE.Mesh(capGeo, material)
  endCap.position.copy(points[points.length - 1])
  group.add(startCap, endCap)

  return group
}

function createLatheTorsoGeometry() {
  // Smooth egg/teardrop profile: broad rounded shoulders tapering to a soft rounded base
  const curve = new THREE.SplineCurve([
    new THREE.Vector2(0.001, -0.46),
    new THREE.Vector2(0.14, -0.43),
    new THREE.Vector2(0.26, -0.28),
    new THREE.Vector2(0.35, -0.02),
    new THREE.Vector2(0.37, 0.22),
    new THREE.Vector2(0.31, 0.38),
    new THREE.Vector2(0.16, 0.44),
    new THREE.Vector2(0.001, 0.45),
  ])
  const geo = new THREE.LatheGeometry(curve.getPoints(32), 48)
  geo.scale(1.0, 1.0, 0.84)
  geo.computeVertexNormals()
  return geo
}

function createLatheCuffGeometry() {
  // Rounded ceramic forearm sleeve with soft bevelled top and bottom lips
  const curve = new THREE.SplineCurve([
    new THREE.Vector2(0.048, -0.115),
    new THREE.Vector2(0.072, -0.105),
    new THREE.Vector2(0.082, -0.03),
    new THREE.Vector2(0.088, 0.06),
    new THREE.Vector2(0.082, 0.11),
    new THREE.Vector2(0.052, 0.118),
  ])
  const geo = new THREE.LatheGeometry(curve.getPoints(20), 32)
  geo.computeVertexNormals()
  return geo
}

function createLatheEarCupGeometry() {
  // Smooth domed headphone ear module
  const curve = new THREE.SplineCurve([
    new THREE.Vector2(0.001, -0.055),
    new THREE.Vector2(0.13, -0.052),
    new THREE.Vector2(0.165, -0.02),
    new THREE.Vector2(0.165, 0.03),
    new THREE.Vector2(0.125, 0.055),
    new THREE.Vector2(0.001, 0.062),
  ])
  const geo = new THREE.LatheGeometry(curve.getPoints(20), 36)
  geo.computeVertexNormals()
  return geo
}

function createArm(side, materials, cuffGeo) {
  const dir = side === 'L' ? 1 : -1

  const shoulder = new THREE.Group()
  shoulder.name = `Shoulder_${side}`
  shoulder.position.set(dir * 0.4, 0.26, 0.02)

  const shoulderJoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.082, 24, 20),
    materials.darkJoint
  )
  shoulderJoint.name = `ShoulderJoint_${side}`
  shoulder.add(shoulderJoint)

  const upperArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.16, 12, 20),
    materials.darkJoint
  )
  upperArm.name = `UpperArm_${side}`
  upperArm.position.set(0, -0.13, 0)
  shoulder.add(upperArm)

  const elbow = new THREE.Group()
  elbow.name = `Elbow_${side}`
  elbow.position.set(0, -0.25, 0)
  shoulder.add(elbow)

  const elbowJoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 20, 16),
    materials.darkJoint
  )
  elbow.add(elbowJoint)

  const cuff = new THREE.Mesh(cuffGeo, materials.whiteShell)
  cuff.name = `ForearmCuff_${side}`
  cuff.position.set(0, -0.11, 0)
  elbow.add(cuff)

  const wrist = new THREE.Group()
  wrist.name = `Wrist_${side}`
  wrist.position.set(0, -0.24, 0)
  elbow.add(wrist)

  const palm = new THREE.Mesh(
    new THREE.SphereGeometry(0.066, 20, 16),
    materials.darkJoint
  )
  palm.scale.set(0.95, 1.1, 0.62)
  wrist.add(palm)

  const fingerSpecs = [
    [-0.044 * dir, -0.036, 0.018, 0.42 * dir, 0.034],
    [-0.032 * dir, -0.074, 0.008, 0.12 * dir, 0.042],
    [-0.008 * dir, -0.082, 0.0, 0.0, 0.046],
    [0.018 * dir, -0.078, -0.004, -0.08 * dir, 0.042],
    [0.04 * dir, -0.068, -0.008, -0.2 * dir, 0.036],
  ]
  fingerSpecs.forEach(([fx, fy, fz, rotZ, len], idx) => {
    const finger = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.012, len, 8, 12),
      materials.darkJoint
    )
    finger.name = `Finger_${side}_${idx + 1}`
    finger.position.set(fx, fy, fz)
    finger.rotation.z = rotZ
    wrist.add(finger)
  })

  return shoulder
}

function buildExpressions(visorGlowMat) {
  const group = new THREE.Group()
  group.name = 'FacialExpressions'
  // Seated cleanly proud of the curved black visor (zero z-fighting)
  group.position.set(0, 0.0, 0.525)

  // Curved points following the visor's slight convex front curvature
  const happy = new THREE.Group()
  happy.name = 'Expr_Happy'
  const leftHappyEye = createSmoothStroke(
    [
      new THREE.Vector3(-0.22, 0.02, -0.02),
      new THREE.Vector3(-0.185, 0.075, 0.0),
      new THREE.Vector3(-0.145, 0.095, 0.008),
      new THREE.Vector3(-0.105, 0.075, 0.004),
      new THREE.Vector3(-0.075, 0.02, -0.006),
    ],
    0.016,
    visorGlowMat
  )
  const rightHappyEye = createSmoothStroke(
    [
      new THREE.Vector3(0.075, 0.02, -0.006),
      new THREE.Vector3(0.105, 0.075, 0.004),
      new THREE.Vector3(0.145, 0.095, 0.008),
      new THREE.Vector3(0.185, 0.075, 0.0),
      new THREE.Vector3(0.22, 0.02, -0.02),
    ],
    0.016,
    visorGlowMat
  )
  const smileArc = createSmoothStroke(
    [
      new THREE.Vector3(-0.085, -0.045, 0.006),
      new THREE.Vector3(-0.045, -0.082, 0.014),
      new THREE.Vector3(0.0, -0.095, 0.016),
      new THREE.Vector3(0.045, -0.082, 0.014),
      new THREE.Vector3(0.085, -0.045, 0.006),
    ],
    0.016,
    visorGlowMat
  )
  happy.add(leftHappyEye, rightHappyEye, smileArc)

  // Normal open friendly eyes + smile
  const normal = new THREE.Group()
  normal.name = 'Expr_Normal'
  const openEyeGeo = new THREE.CapsuleGeometry(0.026, 0.055, 10, 16)
  const leftOpen = new THREE.Mesh(openEyeGeo, visorGlowMat)
  leftOpen.position.set(-0.145, 0.052, 0.004)
  const rightOpen = new THREE.Mesh(openEyeGeo, visorGlowMat)
  rightOpen.position.set(0.145, 0.052, 0.004)
  normal.add(leftOpen, rightOpen, smileArc.clone())
  normal.visible = false

  // Thinking expression (one curious raised eye, one flat brow, subtle offset mouth)
  const thinking = new THREE.Group()
  thinking.name = 'Expr_Thinking'
  const leftThink = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.024, 0.042, 10, 14),
    visorGlowMat
  )
  leftThink.position.set(-0.145, 0.068, 0.004)
  const rightThink = createSmoothStroke(
    [
      new THREE.Vector3(0.09, 0.055, 0.004),
      new THREE.Vector3(0.145, 0.068, 0.008),
      new THREE.Vector3(0.2, 0.062, -0.004),
    ],
    0.015,
    visorGlowMat
  )
  const mouthThink = createSmoothStroke(
    [
      new THREE.Vector3(-0.03, -0.075, 0.014),
      new THREE.Vector3(0.02, -0.072, 0.014),
      new THREE.Vector3(0.065, -0.062, 0.01),
    ],
    0.014,
    visorGlowMat
  )
  thinking.add(leftThink, rightThink, mouthThink)
  thinking.visible = false

  // Concerned / Error expression (slanted brows + small o mouth)
  const concerned = new THREE.Group()
  concerned.name = 'Expr_Error'
  const leftErr = createSmoothStroke(
    [
      new THREE.Vector3(-0.2, 0.038, -0.006),
      new THREE.Vector3(-0.145, 0.062, 0.006),
      new THREE.Vector3(-0.09, 0.08, 0.008),
    ],
    0.015,
    visorGlowMat
  )
  const rightErr = createSmoothStroke(
    [
      new THREE.Vector3(0.09, 0.08, 0.008),
      new THREE.Vector3(0.145, 0.062, 0.006),
      new THREE.Vector3(0.2, 0.038, -0.006),
    ],
    0.015,
    visorGlowMat
  )
  const mouthErr = createSmoothStroke(
    [
      new THREE.Vector3(-0.065, -0.09, 0.012),
      new THREE.Vector3(0.0, -0.068, 0.016),
      new THREE.Vector3(0.065, -0.09, 0.012),
    ],
    0.014,
    visorGlowMat
  )
  concerned.add(leftErr, rightErr, mouthErr)
  concerned.visible = false

  // Surprised expression
  const surprised = new THREE.Group()
  surprised.name = 'Expr_Surprised'
  const circleEyeGeo = new THREE.SphereGeometry(0.038, 18, 16)
  const leftSurp = new THREE.Mesh(circleEyeGeo, visorGlowMat)
  leftSurp.position.set(-0.145, 0.055, 0.004)
  const rightSurp = new THREE.Mesh(circleEyeGeo, visorGlowMat)
  rightSurp.position.set(0.145, 0.055, 0.004)
  const mouthSurp = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.013, 12, 24),
    visorGlowMat
  )
  mouthSurp.position.set(0, -0.075, 0.014)
  surprised.add(leftSurp, rightSurp, mouthSurp)
  surprised.visible = false

  group.add(happy, normal, thinking, concerned, surprised)
  return group
}

function buildRobotScene() {
  const scene = new THREE.Scene()
  scene.name = 'CivicLensRobotScene'

  const materials = {
    whiteShell: new THREE.MeshStandardMaterial({
      name: 'CeramicWhite',
      color: 0xf6f8fb,
      roughness: 0.16,
      metalness: 0.04,
      envMapIntensity: 0.55,
    }),
    blackVisor: new THREE.MeshStandardMaterial({
      name: 'BlackGlassVisor',
      color: 0x030508,
      roughness: 0.22,
      metalness: 0.04,
      envMapIntensity: 0.16,
    }),
    visorBezel: new THREE.MeshStandardMaterial({
      name: 'VisorBezelRim',
      color: 0x1e293b,
      roughness: 0.25,
      metalness: 0.55,
    }),
    darkJoint: new THREE.MeshStandardMaterial({
      name: 'MechanicalJointBlack',
      color: 0x121822,
      roughness: 0.24,
      metalness: 0.52,
    }),
    visorGlow: new THREE.MeshStandardMaterial({
      name: 'VisorWhiteGlow',
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 2.0,
      roughness: 0.15,
    }),
    coralAccent: new THREE.MeshStandardMaterial({
      name: 'SideModuleCoralAccent',
      color: 0xff7563,
      emissive: 0xff5a47,
      emissiveIntensity: 1.05,
      roughness: 0.24,
    }),
    chestGlow: new THREE.MeshStandardMaterial({
      name: 'ChestCoreTealAccent',
      color: 0x38e8dc,
      emissive: 0x159e96,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    }),
  }

  const root = new THREE.Group()
  root.name = 'Root'
  scene.add(root)

  const torso = new THREE.Group()
  torso.name = 'Torso'
  torso.position.set(0, -0.24, 0)
  root.add(torso)

  const torsoGeo = createLatheTorsoGeometry()
  const torsoMesh = new THREE.Mesh(torsoGeo, materials.whiteShell)
  torsoMesh.name = 'TorsoShell'
  torso.add(torsoMesh)

  // Subtle panel seam ring on lower torso
  const seamRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.006, 10, 48),
    materials.visorBezel
  )
  seamRing.rotation.x = Math.PI / 2
  seamRing.scale.set(1.0, 0.84, 1.0)
  seamRing.position.set(0, -0.16, 0)
  torso.add(seamRing)

  // Chest core circle + subtle teal ring
  const chestCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.045, 32),
    materials.darkJoint
  )
  chestCore.rotation.x = Math.PI / 2
  chestCore.position.set(0, 0.1, 0.305)
  torso.add(chestCore)

  const chestRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.013, 14, 36),
    materials.chestGlow
  )
  chestRing.position.set(0, 0.1, 0.318)
  torso.add(chestRing)

  // Neck
  const neck = new THREE.Group()
  neck.name = 'Neck'
  neck.position.set(0, 0.44, 0)
  torso.add(neck)

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.105, 0.14, 28),
    materials.darkJoint
  )
  neck.add(neckMesh)

  // Head
  const head = new THREE.Group()
  head.name = 'Head'
  head.position.set(0, 0.44, 0)
  neck.add(head)

  const headShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 64, 48),
    materials.whiteShell
  )
  headShell.name = 'HeadShell'
  headShell.scale.set(1.16, 0.94, 0.92)
  head.add(headShell)

  // Clean recessed bezel + oval black glass visor proud of the head shell (zero z-fighting)
  const visorBezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.405, 0.02, 20, 64),
    materials.visorBezel
  )
  visorBezel.name = 'VisorBezel'
  visorBezel.scale.set(1.11, 0.83, 0.55)
  visorBezel.position.set(0, 0.0, 0.36)
  head.add(visorBezel)

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.415, 64, 48),
    materials.blackVisor
  )
  visor.name = 'FaceVisor'
  visor.scale.set(1.09, 0.81, 0.43)
  visor.position.set(0, 0.0, 0.355)
  head.add(visor)

  // Smooth Lathe ear modules with subtle coral accents
  const earCupGeo = createLatheEarCupGeometry()
  for (const dir of [-1, 1]) {
    const ear = new THREE.Group()
    ear.name = dir === -1 ? 'Ear_R' : 'Ear_L'
    ear.position.set(dir * 0.615, 0, 0)

    const earCap = new THREE.Mesh(earCupGeo, materials.whiteShell)
    earCap.rotation.z = dir === 1 ? -Math.PI / 2 : Math.PI / 2
    ear.add(earCap)

    const earAccent = new THREE.Mesh(
      new THREE.TorusGeometry(0.132, 0.012, 14, 36),
      materials.coralAccent
    )
    earAccent.rotation.y = Math.PI / 2
    earAccent.position.set(dir * 0.044, 0, 0)
    ear.add(earAccent)

    head.add(ear)
  }

  head.add(buildExpressions(materials.visorGlow))

  const cuffGeo = createLatheCuffGeometry()
  const leftArm = createArm('L', materials, cuffGeo)
  const rightArm = createArm('R', materials, cuffGeo)
  torso.add(leftArm, rightArm)

  // 7 named AnimationClips (including natural blink in IDLE_FLOAT)
  const animations = [
    new THREE.AnimationClip('IDLE_FLOAT', 2.8, [
      makePosTrack('Root', [0, 1.4, 2.8], [
        [0, 0, 0],
        [0, 0.075, 0],
        [0, 0, 0],
      ]),
      makeEulerTrack('Head', [0, 1.4, 2.8], [
        [0, 0, -0.025],
        [0.03, 0.045, 0.025],
        [0, 0, -0.025],
      ]),
      makeEulerTrack('Shoulder_L', [0, 1.4, 2.8], [
        [0, 0, 0.08],
        [0.04, 0, 0.14],
        [0, 0, 0.08],
      ]),
      makeEulerTrack('Shoulder_R', [0, 1.4, 2.8], [
        [0, 0, -0.08],
        [0.04, 0, -0.14],
        [0, 0, -0.08],
      ]),
      // Natural quick blink near t=2.1s
      makeScaleTrack('FacialExpressions', [0, 2.0, 2.1, 2.2, 2.8], [
        [1, 1, 1],
        [1, 1, 1],
        [1, 0.12, 1],
        [1, 1, 1],
        [1, 1, 1],
      ]),
    ]),

    new THREE.AnimationClip('GREETING_WAVE', 2.0, [
      makePosTrack('Root', [0, 0.5, 1.5, 2.0], [
        [0, 0, 0],
        [0, 0.1, 0],
        [0, 0.1, 0],
        [0, 0, 0],
      ]),
      makeEulerTrack('Head', [0, 0.5, 1.5, 2.0], [
        [0, 0, 0],
        [-0.04, 0.12, -0.08],
        [-0.04, -0.06, -0.08],
        [0, 0, 0],
      ]),
      makeEulerTrack('Shoulder_L', [0, 0.4, 1.6, 2.0], [
        [0, 0, 0.08],
        [0, 0, 2.22],
        [0, 0, 2.22],
        [0, 0, 0.08],
      ]),
      makeEulerTrack('Elbow_L', [0, 0.4, 0.8, 1.2, 1.6, 2.0], [
        [0, 0, 0],
        [0, 0, 0.35],
        [0, 0, -0.35],
        [0, 0, 0.35],
        [0, 0, -0.25],
        [0, 0, 0],
      ]),
    ]),

    new THREE.AnimationClip('THINKING', 2.4, [
      makePosTrack('Root', [0, 1.2, 2.4], [
        [0, 0, 0],
        [0, 0.04, 0],
        [0, 0, 0],
      ]),
      makeEulerTrack('Head', [0, 0.6, 1.8, 2.4], [
        [0, 0, 0],
        [0.08, -0.14, 0.14],
        [0.08, -0.1, 0.14],
        [0, 0, 0],
      ]),
      makeEulerTrack('Shoulder_R', [0, 0.6, 1.8, 2.4], [
        [0, 0, -0.08],
        [-0.85, 0.25, -0.45],
        [-0.85, 0.25, -0.45],
        [0, 0, -0.08],
      ]),
      makeEulerTrack('Elbow_R', [0, 0.6, 1.8, 2.4], [
        [0, 0, 0],
        [-1.35, 0, 0.35],
        [-1.35, 0, 0.35],
        [0, 0, 0],
      ]),
    ]),

    new THREE.AnimationClip('RESPONDING', 1.8, [
      makePosTrack('Root', [0, 0.9, 1.8], [
        [0, 0, 0],
        [0, 0.06, 0],
        [0, 0, 0],
      ]),
      makeEulerTrack('Head', [0, 0.45, 0.9, 1.35, 1.8], [
        [0, 0, 0],
        [0.06, 0.08, 0],
        [0, 0, 0],
        [0.06, -0.08, 0],
        [0, 0, 0],
      ]),
      makeEulerTrack('Shoulder_L', [0, 0.45, 1.35, 1.8], [
        [0, 0, 0.08],
        [-0.45, 0, 0.55],
        [-0.25, 0, 0.25],
        [0, 0, 0.08],
      ]),
      makeEulerTrack('Shoulder_R', [0, 0.45, 1.35, 1.8], [
        [0, 0, -0.08],
        [-0.25, 0, -0.25],
        [-0.45, 0, -0.55],
        [0, 0, -0.08],
      ]),
    ]),

    new THREE.AnimationClip('SUCCESS', 1.6, [
      makePosTrack('Root', [0, 0.4, 0.8, 1.2, 1.6], [
        [0, 0, 0],
        [0, 0.16, 0],
        [0, 0.04, 0],
        [0, 0.14, 0],
        [0, 0, 0],
      ]),
      makeEulerTrack('Shoulder_L', [0, 0.4, 1.2, 1.6], [
        [0, 0, 0.08],
        [0, 0, 2.15],
        [0, 0, 2.05],
        [0, 0, 0.08],
      ]),
      makeEulerTrack('Shoulder_R', [0, 0.4, 1.2, 1.6], [
        [0, 0, -0.08],
        [0, 0, -2.15],
        [0, 0, -2.05],
        [0, 0, -0.08],
      ]),
    ]),

    new THREE.AnimationClip('ERROR', 1.8, [
      makeEulerTrack('Head', [0, 0.45, 0.9, 1.35, 1.8], [
        [0, 0, 0],
        [0.1, 0.12, -0.14],
        [0.1, -0.12, 0.14],
        [0.08, 0.08, -0.1],
        [0, 0, 0],
      ]),
      makeEulerTrack('Shoulder_L', [0, 0.45, 1.35, 1.8], [
        [0, 0, 0.08],
        [-0.3, 0, 0.42],
        [-0.3, 0, 0.42],
        [0, 0, 0.08],
      ]),
    ]),

    new THREE.AnimationClip('SLEEP_OR_HIDDEN', 2.0, [
      makePosTrack('Root', [0, 1.0, 2.0], [
        [0, -0.06, 0],
        [0, -0.02, 0],
        [0, -0.06, 0],
      ]),
      makeEulerTrack('Head', [0, 1.0, 2.0], [
        [0.12, 0, 0],
        [0.15, 0, 0],
        [0.12, 0, 0],
      ]),
      makeEulerTrack('Shoulder_L', [0, 2.0], [
        [0, 0, 0.04],
        [0, 0, 0.04],
      ]),
      makeEulerTrack('Shoulder_R', [0, 2.0], [
        [0, 0, -0.04],
        [0, 0, -0.04],
      ]),
    ]),
  ]

  return { scene, animations }
}

const outDir = path.resolve('public/models')
fs.mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, 'civiclens-robot.glb')

const { scene, animations } = buildRobotScene()
const exporter = new GLTFExporter()

exporter.parse(
  scene,
  (result) => {
    fs.writeFileSync(outFile, Buffer.from(result))
    console.log(
      `Generated ${outFile} (${fs.statSync(outFile).size} bytes, ${animations.length} animation clips)`
    )
  },
  (error) => {
    console.error('GLTFExporter failed:', error)
    process.exit(1)
  },
  { binary: true, animations, onlyVisible: false }
)
