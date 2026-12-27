<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Matter from 'matter-js'

const { playWin, playNote } = useSound()

const pitRef = ref<HTMLElement | null>(null)
const items = ref<{ id: number; emoji: string; bg: string; x: number; y: number; a: number; r: number }[]>([])

const stickers = [
  { emoji: '🐈', bg: '#ff7a2f' },
  { emoji: '🎂', bg: '#ff9ec7' },
  { emoji: '📹', bg: '#25ff5c' },
  { emoji: '🎨', bg: '#c7b4ff' },
  { emoji: '🎬', bg: '#ffc933' },
  { emoji: '🔋', bg: '#4de09d' },
  { emoji: '🖤', bg: '#ff4726' },
  { emoji: '⭐', bg: '#ffc933' },
  { emoji: '🖌️', bg: '#2f6bff' },
  { emoji: '👁️', bg: '#ff9ec7' },
  { emoji: '🍕', bg: '#ff7a2f' },
  { emoji: '🎧', bg: '#4de09d' },
  { emoji: '💀', bg: '#ebeef2' },
  { emoji: '🍿', bg: '#ffc933' },
  { emoji: '🤡', bg: '#ff4726' },
  { emoji: '🎉', bg: '#c7b4ff' },
  { emoji: '🔥', bg: '#ff7a2f' },
  { emoji: '💎', bg: '#2f6bff' }
]

let engine: Matter.Engine | null = null
let bodies: Matter.Body[] = []
let raf = 0

function shakePile() {
  playWin()
  bodies.forEach((b) => {
    Matter.Body.setVelocity(b, {
      x: (Math.random() - 0.5) * 18,
      y: -(10 + Math.random() * 14)
    })
    Matter.Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4)
  })
}

// Musical piano scale mapped across the letters of "С ДНЁМ РОЖДЕНИЯ!"
const pianoNotes = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  349.23, // F4
  392.00, // G4
  440.00, // A4
  493.88, // B4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  698.46, // F5
  783.99, // G5
  880.00, // A5
  987.77, // B5
  1046.50 // C6
]

const titleLetters = 'С ДНЁМ РОЖДЕНИЯ!'.split('').map((ch, idx, arr) => {
  const noteIdx = arr.slice(0, idx).filter(c => c !== ' ').length
  return { ch, freq: ch === ' ' ? 0 : pianoNotes[noteIdx % pianoNotes.length] }
})

function onLetterHover(item: { ch: string; freq: number }) {
  if (item.freq > 0) playNote(item.freq)
}

onMounted(() => {
  const el = pitRef.value
  if (!el) return
  const w = el.clientWidth
  const h = el.clientHeight

  engine = Matter.Engine.create({ gravity: { x: 0, y: 1.35 } })
  const wallOpts = { isStatic: true, restitution: 0.4 }
  const ground = Matter.Bodies.rectangle(w / 2, h + 30, w + 100, 60, wallOpts)
  const leftW = Matter.Bodies.rectangle(-30, h / 2, 60, h * 2, wallOpts)
  const rightW = Matter.Bodies.rectangle(w + 30, h / 2, 60, h * 2, wallOpts)
  Matter.Composite.add(engine.world, [ground, leftW, rightW])

  bodies = stickers.map((s, i) => {
    const r = 29 + (i % 3) * 4
    const bx = 60 + Math.random() * Math.max(100, w - 120)
    const by = -Math.random() * 260
    const body = Matter.Bodies.circle(bx, by, r, {
      restitution: 0.55,
      friction: 0.12
    })
    Matter.Composite.add(engine.world, body)
    return body
  })

  items.value = stickers.map((s, i) => ({
    id: i,
    emoji: s.emoji,
    bg: s.bg,
    x: bodies[i].position.x,
    y: bodies[i].position.y,
    a: bodies[i].angle,
    r: 29 + (i % 3) * 4
  }))

  let last = performance.now()
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(32, now - last)
    last = now
    if (engine) {
      Matter.Engine.update(engine, dt)
      items.value = items.value.map((it, i) => ({
        ...it,
        x: bodies[i].position.x,
        y: bodies[i].position.y,
        a: bodies[i].angle
      }))
    }
  }
  raf = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  if (engine) Matter.Engine.clear(engine)
})
</script>

<template>
  <footer class="footer-section curve-top">
    <div class="container">
      <div class="closing-note">
        <span class="chip mono">ФИНАЛ // БЕЗ КРИНЖА</span>
        <p class="honest">
          Короче, с <strong>20-летием</strong>! Пускай этот год будет без лишней духоты,
          с кучей поводов поржать и чтобы всё складывалось как надо.
          ну и там сям как бы — с тебя торт, с меня шоколадка)
        </p>
      </div>

      <div class="hop-title display-font" aria-label="С днём рождения">
        <span
          v-for="(item, i) in titleLetters"
          :key="i"
          class="hop-ch"
          :style="{ animationDelay: `${i * 0.04}s` }"
          @mouseenter="onLetterHover(item)"
        >{{ item.ch === ' ' ? '\u00A0' : item.ch }}</span>
      </div>

      <div class="pit-wrap" ref="pitRef">
        <div
          v-for="it in items"
          :key="it.id"
          class="sticker-ball"
          :style="{
            width: `${it.r * 2}px`,
            height: `${it.r * 2}px`,
            background: it.bg,
            transform: `translate(${it.x - it.r}px, ${it.y - it.r}px) rotate(${it.a}rad)`
          }"
        >
          {{ it.emoji }}
        </div>
        <button class="pill-btn tomato shake-btn" @click="shakePile">
          💥 Встряхнуть!
        </button>
      </div>

      <div class="foot-bottom mono">
        <span>2026 · НЮША (АННА) EDITION</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-section {
  background: var(--ink);
  color: #fff;
  padding: 110px 24px 48px;
}
.container {
  max-width: 1120px;
  margin: 0 auto;
  text-align: center;
}
.chip {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  color: var(--yellow);
  border: 1.5px solid rgba(255, 201, 51, 0.45);
  padding: 5px 12px;
  border-radius: 999px;
  margin-bottom: 18px;
}
.honest {
  max-width: 680px;
  margin: 0 auto 32px;
  font-size: clamp(16px, 2.2vw, 20px);
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.88);
}
.honest strong {
  color: var(--yellow);
}
.hop-title {
  font-size: clamp(50px, 10.5vw, 134px);
  color: var(--yellow);
  margin-bottom: 24px;
  line-height: 0.9;
  user-select: none;
}
.hop-ch {
  display: inline-block;
  transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.16s;
}
.hop-ch:hover {
  transform: translateY(-20px) rotate(-6deg);
  color: var(--pink);
}
.pit-wrap {
  position: relative;
  height: 280px;
  border-radius: 32px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid rgba(255, 255, 255, 0.12);
  overflow: hidden;
  margin-bottom: 28px;
}
.sticker-ball {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 50%;
  border: 3px solid var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  box-shadow: 0 10px 18px rgba(0, 0, 0, 0.28);
  pointer-events: none;
  will-change: transform;
}
.shake-btn {
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 10;
  padding: 12px 22px;
  font-size: 15px;
  box-shadow: 0 10px 24px rgba(255, 71, 38, 0.4);
}
.foot-bottom {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.45);
}
</style>
