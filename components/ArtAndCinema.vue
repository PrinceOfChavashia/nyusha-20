<script setup lang="ts">
import { ref, onMounted } from 'vue'

const { playPop, playError, playWin } = useSound()

// Card 1: No fantasy killer
const fantasyKilled = ref(false)
const killCount = ref(0)
const fantasyItems = ['Эльфы с луками', 'Дракон по имени Игнат', 'Избранный в 14 лет', 'Магическая школа №7']
function killFantasy() {
  fantasyKilled.value = true
  killCount.value++
  playWin()
}

// Card 2: Mini art canvas
const canvasRef = ref<HTMLCanvasElement | null>(null)
const color = ref('#ff4726')
const paletteColors = ['#ff4726', '#15161a', '#2f6bff', '#4de09d', '#ff9ec7', '#ffc933']
let drawing = false
let ctx: CanvasRenderingContext2D | null = null

onMounted(() => {
  const c = canvasRef.value
  if (!c) return
  ctx = c.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }
})

function getPos(e: PointerEvent) {
  const c = canvasRef.value!
  const r = c.getBoundingClientRect()
  return {
    x: (e.clientX - r.left) * (c.width / r.width),
    y: (e.clientY - r.top) * (c.height / r.height)
  }
}
function startDraw(e: PointerEvent) {
  drawing = true
  const p = getPos(e)
  if (!ctx) return
  ctx.beginPath()
  ctx.moveTo(p.x, p.y)
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function moveDraw(e: PointerEvent) {
  if (!drawing || !ctx) return
  const p = getPos(e)
  ctx.strokeStyle = color.value
  ctx.lineWidth = 6
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
}
function stopDraw() {
  drawing = false
}
function clearCanvas() {
  if (!ctx || !canvasRef.value) return
  playError()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height)
}

// Card 3: Officially NOT an outcast anymore!
const stamped = ref(false)
function cancelOutcast() {
  stamped.value = true
  playWin()
}
</script>

<template>
  <section id="facts" class="facts-section curve-top">
    <div class="container">
      <div class="statement display-font">
        <span>КИНО</span>
        <span class="pill-tag red">БЕЗ ЭЛЬФОВ</span>
        <span>+ ДИПЛОМ</span>
        <span class="pill-tag blue">ХУДОЖКИ</span>
        <span>+ НЕ</span>
        <span class="pill-tag mint">ИЗГОЙ</span>
      </div>

      <div class="cards-grid">
        <!-- Card 1: Cinema -->
        <article class="fact-card pink">
          <div class="model-top">
            <ModelToy
              src="/models/cinema_clapper.glb"
              :size="150"
              :quotes="[
                'Дубль 20: Анна!',
                'Психологический триллер > магия',
                'Вырежьте всех орков на монтаже!'
              ]"
            />
          </div>
          <h3 class="c-title display-font">КИНО<br>ДЛЯ МОЗГА</h3>
          <p class="c-desc">Никакого фэнтези. Только тревога, саспенс и мысли после титров.</p>
          <ul class="ban-list">
            <li v-for="item in fantasyItems" :key="item" :class="{ dead: fantasyKilled }">
              {{ fantasyKilled ? '✖ ' : '• ' }}{{ item }}
            </li>
          </ul>
          <button class="pill-btn tomato" @click="killFantasy">
            {{ fantasyKilled ? `Уничтожено (${killCount}x)` : 'Удалить фэнтези с планеты' }}
          </button>
        </article>

        <!-- Card 2: Art College -->
        <article class="fact-card lavender">
          <div class="model-top">
            <ModelToy
              src="/models/art_palette.glb"
              :size="150"
              :quotes="[
                'Цветовой круг на стене детектед!',
                'Нарисуй кота, не стесняйся',
                'Выпускница художки в здании!'
              ]"
            />
          </div>
          <h3 class="c-title display-font">ДИПЛОМ<br>ХУДОЖКИ</h3>
          <p class="c-desc">Мини-холст прямо на сайте. Можешь оставить автограф к 20-летию.</p>
          <canvas
            ref="canvasRef"
            width="280"
            height="140"
            class="mini-canvas"
            @pointerdown="startDraw"
            @pointermove="moveDraw"
            @pointerup="stopDraw"
            @pointercancel="stopDraw"
          />
          <div class="palette-bar">
            <button
              v-for="c in paletteColors"
              :key="c"
              class="swatch"
              :class="{ active: color === c }"
              :style="{ background: c }"
              @click="color = c; playPop(560)"
            />
            <button class="clear-btn mono" @click="clearCanvas">стереть</button>
          </div>
        </article>

        <!-- Card 3: Officially NOT an outcast anymore -->
        <article class="fact-card yellow outcast-card">
          <div class="emoji-top">{{ stamped ? '🎉' : '📜' }}</div>
          <h3 class="c-title display-font">
            {{ stamped ? 'БОЛЬШЕ НЕ' : 'СПИСАНИЕ' }}<br>
            {{ stamped ? 'ИЗГОЙ!' : 'СТАТУСА' }}
          </h3>
          <p class="c-desc">
            Говоришь, была изгоем большую часть жизни? Всё, <strong>лавочка закрыта</strong> —
            вчера ты познакомилась со мной, так что статус официально аннулирован.
          </p>
          <div class="cert-box">
            <div class="mono cert-line">УДОСТОВЕРЕНИЕ ИЗГОЯ №20</div>
            <div class="mono cert-line muted">Владелец: Нюша (Анна)</div>
            <div v-if="stamped" class="stamp display-font">АННУЛИРОВАНО</div>
          </div>
          <button class="pill-btn tomato" @click="cancelOutcast">
            {{ stamped ? '✓ Официально подтверждено' : 'Поставить печать: НЕ ИЗГОЙ' }}
          </button>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.facts-section {
  background: var(--white);
  padding: 110px 24px 110px;
}
.container {
  max-width: 1140px;
  margin: 0 auto;
}
.statement {
  font-size: clamp(46px, 7.6vw, 96px);
  line-height: 0.92;
  text-align: center;
  margin-bottom: 58px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 18px;
}
.pill-tag {
  display: inline-block;
  padding: 6px 20px;
  border-radius: 999px;
  color: #fff;
  font-size: 0.62em;
  border: 3px solid var(--ink);
  transform: rotate(-3deg);
}
.pill-tag.red { background: var(--tomato); }
.pill-tag.blue { background: var(--blue); transform: rotate(2deg); }
.pill-tag.mint { background: var(--mint); color: var(--ink); transform: rotate(-2deg); }

.cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  align-items: stretch;
}
.fact-card {
  border-radius: 32px;
  border: 4px solid var(--ink);
  box-shadow: 9px 9px 0 var(--ink);
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fact-card:hover {
  transform: translateY(-6px) rotate(0deg) !important;
}
.fact-card.pink { background: var(--pink); transform: rotate(-2deg); }
.fact-card.lavender { background: var(--lavender); transform: rotate(1deg); }
.fact-card.yellow { background: var(--yellow); transform: rotate(2deg); }

.model-top {
  display: flex;
  justify-content: center;
  height: 145px;
  align-items: center;
}
.emoji-top {
  font-size: 74px;
  text-align: center;
  height: 145px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.c-title {
  margin: 0;
  font-size: clamp(44px, 4.5vw, 58px);
}
.c-desc {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.45;
}
.ban-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
}
.ban-list li.dead {
  text-decoration: line-through;
  opacity: 0.45;
  color: var(--tomato);
}
.mini-canvas {
  width: 100%;
  height: 132px;
  border-radius: 16px;
  border: 3px solid var(--ink);
  background: #fff;
  cursor: crosshair;
  touch-action: none;
}
.palette-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
}
.swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2.5px solid var(--ink);
  cursor: pointer;
  padding: 0;
  transition: transform 0.12s;
}
.swatch.active {
  transform: scale(1.24);
  box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--ink);
}
.clear-btn {
  margin-left: auto;
  background: #fff;
  border: 2px solid var(--ink);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.cert-box {
  position: relative;
  background: rgba(255, 255, 255, 0.85);
  border: 3px dashed var(--ink);
  border-radius: 18px;
  padding: 18px 14px;
  margin-top: auto;
  text-align: center;
  overflow: hidden;
  min-height: 92px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}
.cert-line {
  font-size: 12px;
  font-weight: 800;
}
.cert-line.muted {
  color: #666;
  font-weight: 600;
}
.stamp {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: var(--tomato);
  border: 4px solid var(--tomato);
  border-radius: 12px;
  margin: 8px;
  transform: rotate(-10deg);
  background: rgba(255, 255, 255, 0.45);
  animation: stampSlam 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes stampSlam {
  from { opacity: 0; transform: scale(2.2) rotate(-18deg); }
  to { opacity: 1; transform: scale(1) rotate(-10deg); }
}
@media (max-width: 900px) {
  .cards-grid { grid-template-columns: 1fr; }
  .fact-card.pink, .fact-card.lavender, .fact-card.yellow { transform: none; }
}
</style>
