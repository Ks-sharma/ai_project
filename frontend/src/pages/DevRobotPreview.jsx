import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Box,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import '../styles/dev-robot-preview.css'

const MODEL_PATH = '/models/civiclens-robot.glb'

export function DevRobotPreview() {
  const viewportRef = useRef(null)
  const controlsApiRef = useRef(null)

  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [errorMsg, setErrorMsg] = useState('')
  const [clips, setClips] = useState([])
  const [activeClip, setActiveClip] = useState('')
  const [isPaused, setIsPaused] = useState(false)
  const [expressions, setExpressions] = useState([])
  const [activeExpression, setActiveExpression] = useState('')
  const [dimensions, setDimensions] = useState(null)

  useEffect(() => {
    let cancelled = false
    let animId = 0
    let resizeObserver = null
    let renderer = null
    let orbitControls = null
    let envRenderTarget = null
    const container = viewportRef.current

    async function initPreview() {
      try {
        const [
          THREE,
          { GLTFLoader },
          { OrbitControls },
          { RoomEnvironment },
        ] = await Promise.all([
          import('three'),
          import('three/examples/jsm/loaders/GLTFLoader.js'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
        ])

        if (cancelled || !container) return

        const width = Math.max(container.clientWidth || 640, 280)
        const height = Math.max(container.clientHeight || 520, 320)

        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0x0b1f33)

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50)
        camera.position.set(0.35, 0.45, 3.4)

        renderer = new THREE.WebGLRenderer({ antialias: true })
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

        orbitControls = new OrbitControls(camera, renderer.domElement)
        orbitControls.enableDamping = true
        orbitControls.dampingFactor = 0.06
        orbitControls.minDistance = 1.4
        orbitControls.maxDistance = 7.5
        orbitControls.target.set(0, 0.18, 0)
        orbitControls.update()

        // Studio lighting angled to sculpt ceramic without front visor glare
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x102840, 1.3)
        scene.add(hemiLight)

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.45)
        keyLight.position.set(3.4, 4.2, 2.0)
        scene.add(keyLight)

        const rimLight = new THREE.DirectionalLight(0x38e8dc, 0.95)
        rimLight.position.set(-2.8, 1.8, -2.5)
        scene.add(rimLight)

        const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55)
        fillLight.position.set(-2.4, -0.6, 1.8)
        scene.add(fillLight)

        // Subtle studio floor ring for spatial reference
        const floorRing = new THREE.Mesh(
          new THREE.RingGeometry(0.68, 0.71, 48),
          new THREE.MeshBasicMaterial({
            color: 0x159e96,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
          })
        )
        floorRing.rotation.x = -Math.PI / 2
        floorRing.position.y = -0.82
        scene.add(floorRing)

        const loader = new GLTFLoader()
        const gltf = await loader.loadAsync(MODEL_PATH)
        if (cancelled || !container) return

        const model = gltf.scene
        scene.add(model)

        const box = new THREE.Box3().setFromObject(model)
        const size = new THREE.Vector3()
        box.getSize(size)
        setDimensions({
          width: size.x.toFixed(3),
          height: size.y.toFixed(3),
          depth: size.z.toFixed(3),
        })

        const mixer = new THREE.AnimationMixer(model)
        const actions = {}
        const clipList = (gltf.animations || []).map((clip) => {
          actions[clip.name] = mixer.clipAction(clip)
          return {
            name: clip.name,
            duration: clip.duration.toFixed(2),
          }
        })

        const exprGroups = {}
        const exprNames = []
        model.traverse((obj) => {
          if (obj.name && obj.name.startsWith('Expr_')) {
            exprGroups[obj.name] = obj
            exprNames.push(obj.name)
          }
          if (obj.isMesh && obj.material?.name === 'BlackGlassVisor') {
            obj.material.envMapIntensity = 0.16
            obj.material.roughness = 0.22
            obj.material.metalness = 0.04
          }
        })

        let currentAction = null
        let pausedFlag = false

        const playClip = (clipName) => {
          const next = actions[clipName]
          if (!next) return
          next.reset()
          next.play()
          if (currentAction && currentAction !== next) {
            currentAction.crossFadeTo(next, 0.25, true)
          }
          currentAction = next
          pausedFlag = false
          setActiveClip(clipName)
          setIsPaused(false)
        }

        const togglePause = () => {
          pausedFlag = !pausedFlag
          if (currentAction) {
            currentAction.paused = pausedFlag
          }
          setIsPaused(pausedFlag)
        }

        const selectExpression = (exprName) => {
          Object.entries(exprGroups).forEach(([name, grp]) => {
            grp.visible = name === exprName
          })
          setActiveExpression(exprName)
        }

        const resetCamera = () => {
          camera.position.set(0.35, 0.45, 3.4)
          orbitControls.target.set(0, 0.18, 0)
          orbitControls.update()
        }

        controlsApiRef.current = {
          playClip,
          togglePause,
          selectExpression,
          resetCamera,
        }

        setClips(clipList)
        setExpressions(exprNames)
        if (exprNames.includes('Expr_Happy')) {
          selectExpression('Expr_Happy')
        } else if (exprNames.length > 0) {
          selectExpression(exprNames[0])
        }

        if (actions.IDLE_FLOAT) {
          playClip('IDLE_FLOAT')
        } else if (clipList.length > 0) {
          playClip(clipList[0].name)
        }

        container.replaceChildren(renderer.domElement)
        setStatus('ready')

        resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0]
          if (!entry || !renderer) return
          const w = Math.max(Math.round(entry.contentRect.width), 280)
          const h = Math.max(Math.round(entry.contentRect.height), 320)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h, false)
        })
        resizeObserver.observe(container)

        const clock = new THREE.Clock()
        const animate = () => {
          if (cancelled) return
          const delta = Math.min(clock.getDelta(), 0.05)
          if (!pausedFlag) {
            mixer.update(delta)
          }
          orbitControls.update()
          renderer.render(scene, camera)
          animId = window.requestAnimationFrame(animate)
        }
        animId = window.requestAnimationFrame(animate)
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err?.message || 'Failed to load GLB model.')
          setStatus('error')
        }
      }
    }

    initPreview()

    return () => {
      cancelled = true
      controlsApiRef.current = null
      if (animId) window.cancelAnimationFrame(animId)
      if (resizeObserver) resizeObserver.disconnect()
      if (orbitControls) orbitControls.dispose()
      if (envRenderTarget) envRenderTarget.dispose()
      if (renderer) renderer.dispose()
      if (container) container.replaceChildren()
    }
  }, [])

  return (
    <div className="dev-robot-preview-page">
      <header className="dev-preview-topbar">
        <div className="dev-preview-title-group">
          <span className="dev-preview-pill">DEV ONLY</span>
          <h1>CivicLens 3D Robot Preview</h1>
          <code>{MODEL_PATH}</code>
        </div>
        <div className="dev-preview-top-actions">
          <button
            type="button"
            className="dev-preview-btn"
            onClick={() => controlsApiRef.current?.resetCamera()}
            disabled={status !== 'ready'}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset Camera</span>
          </button>
          <Link to="/" className="dev-preview-btn dev-preview-btn-secondary">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <div className="dev-preview-grid">
        <section className="dev-preview-stage-card" aria-label="3D Viewport">
          <div ref={viewportRef} className="dev-preview-canvas-host" />

          {status === 'loading' && (
            <div className="dev-preview-overlay" role="status">
              <Loader2 className="dev-preview-spin" size={28} aria-hidden="true" />
              <span>Loading {MODEL_PATH}…</span>
            </div>
          )}

          {status === 'error' && (
            <div className="dev-preview-overlay dev-preview-error" role="alert">
              <AlertCircle size={28} aria-hidden="true" />
              <strong>Unable to load 3D model</strong>
              <p>{errorMsg}</p>
            </div>
          )}

          <div className="dev-preview-hint">
            Drag to rotate · Scroll to zoom · Right-drag to pan
          </div>
        </section>

        <aside className="dev-preview-inspector" aria-label="Model Inspector">
          <div className="dev-inspector-section">
            <div className="dev-inspector-heading">
              <Box size={16} aria-hidden="true" />
              <h2>Model Dimensions</h2>
            </div>
            {dimensions ? (
              <dl className="dev-dimensions-grid">
                <div>
                  <dt>Width (X)</dt>
                  <dd>{dimensions.width} u</dd>
                </div>
                <div>
                  <dt>Height (Y)</dt>
                  <dd>{dimensions.height} u</dd>
                </div>
                <div>
                  <dt>Depth (Z)</dt>
                  <dd>{dimensions.depth} u</dd>
                </div>
              </dl>
            ) : (
              <p className="dev-inspector-muted">Measuring bounding box…</p>
            )}
          </div>

          <div className="dev-inspector-section">
            <div className="dev-inspector-heading-row">
              <h2>Animation Clips ({clips.length})</h2>
              <button
                type="button"
                className="dev-preview-btn dev-preview-btn-sm"
                onClick={() => controlsApiRef.current?.togglePause()}
                disabled={status !== 'ready' || clips.length === 0}
              >
                {isPaused ? (
                  <>
                    <Play size={13} aria-hidden="true" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause size={13} aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            </div>

            <div className="dev-clip-list">
              {clips.map((clip) => (
                <button
                  key={clip.name}
                  type="button"
                  className={`dev-clip-btn ${activeClip === clip.name ? 'is-active' : ''}`}
                  onClick={() => controlsApiRef.current?.playClip(clip.name)}
                >
                  <span className="dev-clip-name">{clip.name}</span>
                  <span className="dev-clip-duration">{clip.duration}s</span>
                </button>
              ))}
            </div>
          </div>

          {expressions.length > 0 && (
            <div className="dev-inspector-section">
              <h2>Facial Expressions ({expressions.length})</h2>
              <div className="dev-expr-list">
                {expressions.map((expr) => (
                  <button
                    key={expr}
                    type="button"
                    className={`dev-expr-btn ${activeExpression === expr ? 'is-active' : ''}`}
                    onClick={() =>
                      controlsApiRef.current?.selectExpression(expr)
                    }
                  >
                    {expr.replace('Expr_', '')}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
