<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'

const { playPop, playWin, playError, soundEnabled } = useSound()

const roomRef = ref<HTMLElement | null>(null)
const mx = ref(50)
const my = ref(50)
const nvgOn = ref(true)
const battery = ref(100)
const found = ref<string[]>([])
const scareActive = ref(false)
const scareDone = ref(false)
const lastNote = ref('Води мышкой/пальцем по темноте — найди все 3 улики, пока батарейка не села!')
let timer: number | null = null

const items = [
  { id: 'cat', x: 22, y: 66, emoji: '🐈', label: 'Рыжий кот', note: 'Кот найден! Он единственный не боится темноты.' },
  { id: 'bat', x: 76, y: 30, emoji: '🔋', label: 'Батарейка', note: '+45% заряда! Можно вылезать из шкафа.' },
  { id: 'tape', x: 64, y: 74, emoji: '📼', label: 'Кассета', note: 'Улика найдена... кажется, сейчас что-то будет!' }
]

const won = computed(() => found.value.length === items.length)

function playScreamSound() {
  if (!soundEnabled.value) return
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    const c = new AudioCtx()
    // Harsh dissonant Outlast-style horror sting
    const freqs = [110, 155, 620, 932, 1340]
    freqs.forEach((f, idx) => {
      const osc = c.createOscillator()
      const g = c.createGain()
      osc.type = idx < 2 ? 'sawtooth' : 'square'
      osc.frequency.setValueAtTime(f, c.currentTime)
      osc.frequency.exponentialRampToValueAtTime(f * (idx < 2 ? 0.45 : 1.35), c.currentTime + 0.55)
      g.gain.setValueAtTime(idx < 2 ? 0.14 : 0.055, c.currentTime)
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.72)
      osc.connect(g).connect(c.destination)
      osc.start()
      osc.stop(c.currentTime + 0.75)
    })
  } catch {}
}

function triggerJumpscare() {
  scareActive.value = true
  scareDone.value = true
  playScreamSound()
  window.setTimeout(() => {
    scareActive.value = false
    lastNote.value = 'ХА-ХА, С 20-ЛЕТИЕМ! Надеюсь, не выронила телефон 😅'
  }, 1150)
}

function onMove(e: PointerEvent) {
  const el = roomRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  mx.value = ((e.clientX - r.left) / r.width) * 100
  my.value = ((e.clientY - r.top) / r.height) * 100
}

function collect(item: { id: string; note: string }) {
  if (!nvgOn.value || battery.value <= 0) {
    playError()
    lastNote.value = 'Темно как в подвале лечебницы! Включи ПНВ или заряди батарейку.'
    return
  }
  if (found.value.includes(item.id)) return
  found.value.push(item.id)
  if (item.id === 'bat') {
    battery.value = Math.min(100, battery.value + 45)
  }
  lastNote.value = item.note
  if (won.value) {
    window.setTimeout(() => triggerJumpscare(), 350)
  } else {
    playPop(680)
  }
}

function recharge() {
  battery.value = 100
  nvgOn.value = true
  playPop(820)
  lastNote.value = 'Заряд 100%. Нюша (Анна) снова видит в темноте!'
}

onMounted(() => {
  timer = window.setInterval(() => {
    if (nvgOn.value && battery.value > 0 && !won.value) {
      battery.value = Math.max(0, +(battery.value - 1.2).toFixed(1))
    }
  }, 400)
})

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
})
</script>

<template>
  <section id="outlast" class="outlast-section curve-top">
    <div class="container">
      <div class="top-row">
        <div>
          <span class="chip mono">МИНИ-ИГРА #1 // OUTLAST MODE</span>
          <h2 class="sec-title display-font">НОЧНОЕ ВИДЕНИЕ</h2>
        </div>
        <div class="toy-slot">
          <ModelToy
            src="/models/outlast_cam.glb"
            :size="170"
            :quotes="[
              'Прячься в шкаф!',
              'Батарейки опять на 1%...',
              'Записываю доказательства, что фэнтези — скукота',
              'Щёлк. Камера всё видит.'
            ]"
          />
        </div>
      </div>

      <div
        ref="roomRef"
        class="nvg-room"
        :class="{ off: !nvgOn || battery <= 0 }"
        :style="{
          '--mx': `${mx}%`,
          '--my': `${my}%`
        }"
        @pointermove="onMove"
      >
        <div class="room-content">
          <div class="wall-text display-font">НЕ ОБОРАЧИВАЙСЯ<br><span>NO FANTASY ALLOWED</span></div>
          <div class="easter mono">не пугайся... хотя ладно, немного пугайся</div>

          <button
            v-for="item in items"
            :key="item.id"
            class="clue"
            :class="{ found: found.includes(item.id) }"
            :style="{ left: `${item.x}%`, top: `${item.y}%` }"
            @click.stop="collect(item)"
          >
            <span class="c-emoji">{{ item.emoji }}</span>
            <span class="c-lbl mono">{{ found.includes(item.id) ? '✓' : item.label }}</span>
          </button>
        </div>

        <div class="dark-mask" />
        <div class="scanlines" />

        <div class="hud top-left mono">
          <span class="rec-dot" /> REC ● 20:00:26
        </div>
        <div class="hud top-right mono">
          BAT {{ Math.round(battery) }}%
          <span class="bat-bar">
            <span class="bat-fill" :style="{ width: `${battery}%`, background: battery < 25 ? '#ff4726' : '#25ff5c' }" />
          </span>
        </div>
        <div class="hud bottom-left mono">
          УЛИКИ: {{ found.length }} / {{ items.length }}
        </div>
      </div>

      <div class="controls">
        <p class="note mono">{{ lastNote }}</p>
        <div class="btns">
          <button class="pill-btn" @click="nvgOn = !nvgOn; playPop(420)">
            {{ nvgOn ? 'Выкл. ПНВ' : 'Вкл. ПНВ' }}
          </button>
          <button class="pill-btn tomato" @click="recharge">
            🔋 Зарядить
          </button>
          <button class="pill-btn scare-trigger" @click="triggerJumpscare">
            👁️ {{ scareDone ? 'Ещё скример' : 'Не нажимать' }}
          </button>
        </div>
      </div>
    </div>

    <!-- JUMPSCARE OVERLAY -->
    <div v-if="scareActive" class="jumpscare">
      <div class="scare-inner">
        <div class="scare-face">👁️👄👁️</div>
        <div class="scare-text display-font">БУ!<br>С 20-ЛЕТИЕМ, АННА!</div>
        <div class="scare-sub mono">ОПЯТЬ БАТАРЕЙКА СЕЛА</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.outlast-section {
  background: #0d110e;
  color: #fff;
  padding: 110px 24px 100px;
}
.container {
  max-width: 1080px;
  margin: 0 auto;
}
.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.chip {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: var(--nvg);
  border: 1px solid rgba(37, 255, 92, 0.35);
  padding: 5px 12px;
  border-radius: 999px;
  margin-bottom: 10px;
}
.sec-title {
  margin: 0;
  font-size: clamp(56px, 10vw, 118px);
  color: var(--nvg);
}
.nvg-room {
  position: relative;
  height: 410px;
  border-radius: 28px;
  overflow: hidden;
  border: 3px solid rgba(37, 255, 92, 0.45);
  background: #0f2414;
  cursor: crosshair;
  touch-action: none;
  box-shadow: 0 0 60px rgba(37, 255, 92, 0.14);
}
.room-content {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 25%, rgba(37, 255, 92, 0.12), transparent 45%),
    repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 42px),
    #112a18;
}
.wall-text {
  position: absolute;
  left: 50%;
  top: 46%;
  transform: translate(-50%, -50%) rotate(-4deg);
  font-size: clamp(46px, 9vw, 96px);
  color: rgba(37, 255, 92, 0.24);
  text-align: center;
  pointer-events: none;
}
.wall-text span {
  font-size: 0.48em;
  color: rgba(255, 71, 38, 0.35);
}
.easter {
  position: absolute;
  right: 26px;
  bottom: 52px;
  font-size: 12px;
  color: rgba(37, 255, 92, 0.55);
  pointer-events: none;
}
.clue {
  position: absolute;
  transform: translate(-50%, -50%);
  background: rgba(13, 17, 14, 0.72);
  border: 2px solid var(--nvg);
  border-radius: 18px;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: var(--nvg);
  cursor: pointer;
  transition: transform 0.16s, background 0.16s;
  z-index: 2;
}
.clue:hover {
  transform: translate(-50%, -50%) scale(1.12);
  background: rgba(37, 255, 92, 0.2);
}
.clue.found {
  border-color: var(--yellow);
  color: var(--yellow);
  background: rgba(255, 201, 51, 0.16);
}
.c-emoji { font-size: 30px; }
.c-lbl { font-size: 11px; font-weight: 700; }

.dark-mask {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  background: radial-gradient(
    circle 125px at var(--mx) var(--my),
    rgba(37, 255, 92, 0.08) 0%,
    rgba(4, 10, 5, 0.90) 68%,
    rgba(2, 4, 3, 0.98) 100%
  );
}
.nvg-room.off .dark-mask {
  background: rgba(2, 4, 3, 0.985);
}
.scanlines {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.16) 0px,
    rgba(0, 0, 0, 0.16) 1px,
    transparent 1px,
    transparent 4px
  );
}
.hud {
  position: absolute;
  z-index: 5;
  color: var(--nvg);
  font-size: 12px;
  font-weight: 700;
  text-shadow: 0 0 8px rgba(37, 255, 92, 0.7);
  pointer-events: none;
  display: flex;
  align-items: center;
  gap: 8px;
}
.top-left { top: 18px; left: 20px; }
.top-right { top: 18px; right: 20px; }
.bottom-left { bottom: 18px; left: 20px; }
.rec-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--tomato);
  box-shadow: 0 0 10px var(--tomato);
  animation: blink 1s infinite;
}
@keyframes blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.25; }
}
.bat-bar {
  display: inline-block;
  width: 58px;
  height: 12px;
  border: 2px solid var(--nvg);
  padding: 1px;
}
.bat-fill {
  display: block;
  height: 100%;
  transition: width 0.25s;
}
.controls {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.note {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
}
.btns {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.scare-trigger {
  background: #1b221d;
  border-color: rgba(37, 255, 92, 0.55);
  color: var(--nvg);
}

/* Jumpscare overlay */
.jumpscare {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
  animation: scareFlash 0.12s infinite alternate;
  pointer-events: none;
}
.scare-inner {
  text-align: center;
  animation: scareZoom 0.14s infinite alternate;
}
.scare-face {
  font-size: clamp(92px, 24vw, 220px);
  line-height: 1;
  filter: contrast(1.8) saturate(2);
}
.scare-text {
  font-size: clamp(58px, 13vw, 150px);
  color: #fff;
  text-shadow: 6px 0 #ff2a2a, -6px 0 #25ff5c;
  margin-top: 10px;
}
.scare-sub {
  color: var(--yellow);
  font-size: 18px;
  font-weight: 800;
  margin-top: 10px;
}
@keyframes scareFlash {
  from { background: #120000; }
  to { background: #ff001e; }
}
@keyframes scareZoom {
  from { transform: scale(1.02) rotate(-2deg); }
  to { transform: scale(1.16) rotate(2deg); }
}
</style>
