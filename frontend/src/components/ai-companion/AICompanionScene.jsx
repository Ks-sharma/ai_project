import { useEffect, useRef, useState } from 'react'
import { AICompanionFallback } from './AICompanionFallback'
import { getGLBAnimationForState } from '../../utils/aiAnimationController'

const DEFAULT_GLB_URL =
  import.meta.env.VITE_ROBOT_GLB_URL?.trim() || '/models/civiclens-robot.glb'

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

function resolveModelUrl(propModelUrl) {
  if (propModelUrl) {
    return propModelUrl
  }
  if (import.meta.env.DEV) {
    const testUrl = sessionStorage.getItem('civiclens_test_glb_url')?.trim()
    if (testUrl) {
      return testUrl
    }
  }
  return DEFAULT_GLB_URL
}

/**
 * Single-instance Three.js GLB 3D renderer for the CivicLens AI Companion.
 *
 * Lazy-loads `three` and `GLTFLoader` on desktop when WebGL is supported and
 * `prefers-reduced-motion` is disabled, renders `/models/civiclens-robot.glb`
 * with studio lighting, and switches named AnimationClips + facial expression
 * meshes in response to the centralized animation controller.
 *
 * Falls back cleanly to `AICompanionFallback` on mobile, reduced-motion,
 * missing WebGL, or model load failure.
 */
export function AICompanionScene({
  state = 'idle_float',
  isInHeader = false,
  isMobile = false,
  prefersReducedMotion = false,
  modelUrl = '',
}) {
  const hostRef = useRef(null)
  const runtimeRef = useRef(null)
  const stateRef = useRef(state)
  const isInHeaderRef = useRef(isInHeader)
  const [asyncStatus, setAsyncStatus] = useState('loading')

  const effectiveModelUrl = resolveModelUrl(modelUrl)
  const { clip: activeClip, expression: activeExpression } =
    getGLBAnimationForState(state)

  const syncFallbackReason = isMobile
    ? 'fallback-mobile'
    : prefersReducedMotion
      ? 'fallback-reduced-motion'
      : !supportsWebGL()
        ? 'fallback-no-webgl'
        : null

  useEffect(() => {
    if (syncFallbackReason) {
      return undefined
    }

    let cancelled = false
    let animationFrameId = 0
    let resizeObserver = null
    let renderer = null
    let envRenderTarget = null
    const hostEl = hostRef.current

    async function initThreeScene() {
      try {
        const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/loaders/GLTFLoader.js'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
        ])

        if (cancelled || !hostEl) {
          return
        }

        const width = Math.max(hostEl.clientWidth || 112, 44)
        const height = Math.max(hostEl.clientHeight || 112, 44)

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30)

        const applyCameraFraming = (inHeader) => {
          if (inHeader) {
            camera.position.set(0, 0.34, 3.65)
            camera.lookAt(0, 0.3, 0)
          } else {
            camera.position.set(0, 0.26, 3.85)
            camera.lookAt(0, 0.24, 0)
          }
          camera.updateProjectionMatrix()
        }
        applyCameraFraming(isInHeaderRef.current)

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          premultipliedAlpha: false,
          powerPreference: 'high-performance',
        })
        renderer.setClearColor(0x000000, 0)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(width, height)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.1

        const pmrem = new THREE.PMREMGenerator(renderer)
        envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04)
        scene.environment = envRenderTarget.texture
        scene.environmentIntensity = 0.45
        pmrem.dispose()

        renderer.domElement.style.width = '100%'
        renderer.domElement.style.height = '100%'
        renderer.domElement.style.display = 'block'

        // Studio 3-point lighting angled to sculpt ceramic without front visor glare
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x102840, 1.3)
        scene.add(hemiLight)

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.45)
        keyLight.position.set(3.4, 4.2, 2.0)
        scene.add(keyLight)

        const rimLight = new THREE.DirectionalLight(0x38e8dc, 0.95)
        rimLight.position.set(-2.8, 1.6, -2.4)
        scene.add(rimLight)

        const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55)
        fillLight.position.set(-2.4, -0.6, 1.8)
        scene.add(fillLight)

        const loader = new GLTFLoader()
        const gltf = await loader.loadAsync(effectiveModelUrl)
        if (cancelled || !hostEl) {
          return
        }

        const model = gltf.scene
        model.position.set(0, 0.02, 0)
        scene.add(model)

        const mixer = new THREE.AnimationMixer(model)
        const actions = {}
        for (const clip of gltf.animations || []) {
          actions[clip.name] = mixer.clipAction(clip)
        }

        const expressionGroups = {}
        model.traverse((obj) => {
          if (obj.name && obj.name.startsWith('Expr_')) {
            expressionGroups[obj.name] = obj
          }
          if (obj.isMesh && obj.material?.name === 'BlackGlassVisor') {
            obj.material.envMapIntensity = 0.16
            obj.material.roughness = 0.22
            obj.material.metalness = 0.04
          }
        })

        const applyState = (nextState) => {
          const { clip: clipName, expression: exprName } =
            getGLBAnimationForState(nextState)

          Object.entries(expressionGroups).forEach(([name, grp]) => {
            grp.visible = name === exprName
          })

          const nextAction = actions[clipName] || actions.IDLE_FLOAT
          if (nextAction && runtimeRef.current?.currentAction !== nextAction) {
            const prevAction = runtimeRef.current?.currentAction
            nextAction.reset()
            nextAction.play()
            if (prevAction && prevAction !== nextAction) {
              prevAction.crossFadeTo(nextAction, 0.25, true)
            }
            if (runtimeRef.current) {
              runtimeRef.current.currentAction = nextAction
            }
          }
        }

        const applyCameraAndPose = (inHeader) => {
          applyCameraFraming(inHeader)
          model.rotation.x = inHeader ? 0.09 : 0
        }

        runtimeRef.current = {
          actions,
          expressionGroups,
          currentAction: null,
          applyState,
          applyCameraFraming: applyCameraAndPose,
        }

        applyCameraAndPose(isInHeaderRef.current)
        applyState(stateRef.current)
        hostEl.replaceChildren(renderer.domElement)
        setAsyncStatus('ready')

        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0]
          if (!entry || !renderer) return
          const w = Math.max(Math.round(entry.contentRect.width), 44)
          const h = Math.max(Math.round(entry.contentRect.height), 44)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h, false)
          renderer.render(scene, camera)
        })
        resizeObserver.observe(hostEl)

        const clock = new THREE.Clock()
        const animate = () => {
          if (cancelled) return
          const delta = Math.min(clock.getDelta(), 0.05)
          mixer.update(delta)
          renderer.render(scene, camera)
          animationFrameId = window.requestAnimationFrame(animate)
        }
        animationFrameId = window.requestAnimationFrame(animate)
      } catch {
        if (!cancelled) {
          setAsyncStatus('fallback-error')
        }
      }
    }

    initThreeScene()

    return () => {
      cancelled = true
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId)
      }
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
      runtimeRef.current = null
      if (envRenderTarget) {
        envRenderTarget.dispose()
      }
      if (renderer) {
        renderer.dispose()
      }
      if (hostEl) {
        hostEl.replaceChildren()
      }
    }
  }, [effectiveModelUrl, syncFallbackReason])

  useEffect(() => {
    stateRef.current = state
    isInHeaderRef.current = isInHeader
    if (asyncStatus === 'ready' && runtimeRef.current?.applyState) {
      runtimeRef.current.applyState(state)
    }
    if (asyncStatus === 'ready' && runtimeRef.current?.applyCameraFraming) {
      runtimeRef.current.applyCameraFraming(isInHeader)
    }
  }, [asyncStatus, isInHeader, state])

  const effectiveStatus = syncFallbackReason || asyncStatus

  if (effectiveStatus !== 'ready' && effectiveStatus !== 'loading') {
    return <AICompanionFallback state={state} reason={effectiveStatus} />
  }

  return (
    <div
      className={`ai-companion-visual ai-companion-scene state-${state}`}
      data-renderer={effectiveStatus === 'ready' ? 'three-glb' : 'loading'}
      data-active-clip={activeClip}
      data-active-expression={activeExpression}
    >
      <div
        ref={hostRef}
        className="ai-companion-three-host"
        aria-hidden="true"
      />
      {effectiveStatus === 'loading' && (
        <div className="ai-companion-loading-overlay" aria-hidden="true">
          <AICompanionFallback state={state} reason="loading" />
        </div>
      )}
    </div>
  )
}
