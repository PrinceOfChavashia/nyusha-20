<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const props = withDefaults(defineProps<{
  src: string
  quotes?: string[]
  size?: number
  autoSpin?: boolean
  initialRotY?: number
  tiltX?: number
  scaleMult?: number
  enableDrag?: boolean
}>(), {
  quotes: () => [],
  size: 240,
  autoSpin: true,
  initialRotY: 0.45,
  tiltX: 0.12,
  scaleMult: 1,
  enableDrag: true
})

const emit = defineEmits<{ (e: 'poke', count: number): void }>()

const host = ref<HTMLElement | null>(null)
const activeQuote = ref('')
const pokeCount = ref(0)
let quoteTimer: number | null = null

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let modelGroup: THREE.Group | null = null
let rafId = 0
let disposed = false

// Drag & bounce physics
let isDragging = false
let lastX = 0
let lastY = 0
let targetRotY = props.initialRotY
let targetRotX = props.tiltX
let velY = 0
let bounce = 0
let bounceVel = 0

const { playPop } = useSound()

function poke() {
  pokeCount.value++
  bounceVel = 0.24
  velY += 0.16
  playPop(440 + Math.random() * 240)
  emit('poke', pokeCount.value)
  if (props.quotes.length) {
    activeQuote.value = props.quotes[(pokeCount.value - 1) % props.quotes.length]
    if (quoteTimer) window.clearTimeout(quoteTimer)
    quoteTimer = window.setTimeout(() => { activeQuote.value = '' }, 2600)
  }
}

function onPointerDown(e: PointerEvent) {
  if (!props.enableDrag) return
  isDragging = true
  lastX = e.clientX
  lastY = e.clientY
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging) return
  const dx = e.clientX - lastX
  const dy = e.clientY - lastY
  lastX = e.clientX
  lastY = e.clientY
  targetRotY += dx * 0.014
  targetRotX = Math.max(-0.8, Math.min(0.9, targetRotX + dy * 0.01))
  velY = dx * 0.0025
}

function onPointerUp(e: PointerEvent) {
  if (!isDragging) return
  isDragging = false
  if (Math.abs(velY) < 0.004) {
    poke()
  }
}

onMounted(() => {
  const el = host.value
  if (!el) return

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  camera.position.set(0, 0.25, 4.4)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(props.size, props.size)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
  renderer.outputColorSpace = THREE.SRGBColorSpace
  el.appendChild(renderer.domElement)

  // Bright toybox studio lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffd6e8, 1.4)
  scene.add(hemi)
  const key = new THREE.DirectionalLight(0xffffff, 2.2)
  key.position.set(3, 5, 4)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x88ccff, 1.1)
  rim.position.set(-4, 2, -3)
  scene.add(rim)
  const warm = new THREE.DirectionalLight(0xffcf88, 0.8)
  warm.position.set(-2, -2, 3)
  scene.add(warm)

  modelGroup = new THREE.Group()
  modelGroup.rotation.y = props.initialRotY
  modelGroup.rotation.x = props.tiltX
  scene.add(modelGroup)

  const loader = new GLTFLoader()
  loader.load(props.src, (gltf) => {
    if (disposed || !modelGroup) return
    const root = gltf.scene
    // Center & normalize bounding box
    const box = new THREE.Box3().setFromObject(root)
    const sizeV = new THREE.Vector3()
    const centerV = new THREE.Vector3()
    box.getSize(sizeV)
    box.getCenter(centerV)
    const maxDim = Math.max(sizeV.x, sizeV.y, sizeV.z) || 1
    const s = (2.25 / maxDim) * props.scaleMult
    root.scale.setScalar(s)
    root.position.sub(centerV.multiplyScalar(s))
    modelGroup.add(root)
  })

  let t = 0
  const animate = () => {
    if (disposed) return
    rafId = requestAnimationFrame(animate)
    t += 0.016
    if (modelGroup) {
      if (!isDragging) {
        if (props.autoSpin) targetRotY += 0.008
        targetRotY += velY
        velY *= 0.92
      }
      // Spring bounce on poke
      bounceVel += (0 - bounce) * 0.18
      bounceVel *= 0.72
      bounce += bounceVel

      modelGroup.rotation.y += (targetRotY - modelGroup.rotation.y) * 0.14
      modelGroup.rotation.x += (targetRotX - modelGroup.rotation.x) * 0.14
      modelGroup.position.y = Math.sin(t * 2.2) * 0.07 + bounce
      const squash = 1 + bounce * 0.35
      modelGroup.scale.set(1 - bounce * 0.18, squash, 1 - bounce * 0.18)
    }
    if (renderer && scene && camera) renderer.render(scene, camera)
  }
  animate()
})

onBeforeUnmount(() => {
  disposed = true
  cancelAnimationFrame(rafId)
  if (quoteTimer) window.clearTimeout(quoteTimer)
  renderer?.dispose()
})
</script>

<template>
  <div
    class="toy-wrap"
    :style="{ width: `${size}px`, height: `${size}px` }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @click.stop
  >
    <div v-if="activeQuote" class="bubble-tip" style="top: -12px; left: 50%;">
      {{ activeQuote }}
    </div>
    <div ref="host" class="toy-canvas" />
  </div>
</template>

<style scoped>
.toy-wrap {
  position: relative;
  cursor: grab;
  user-select: none;
  touch-action: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 18px 26px rgba(21, 22, 26, 0.22));
}
.toy-wrap:active {
  cursor: grabbing;
}
.toy-canvas :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}
</style>
