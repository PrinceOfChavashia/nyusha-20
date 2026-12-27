<script setup lang="ts">
import { ref } from 'vue'

const { playPop, playWin } = useSound()

const slices = [
  { label: 'Психотриллер', color: '#ff4726', text: '#fff', prize: 'Вечер психологического триллера без единого эльфа и дракона!' },
  { label: 'Погладить кота', color: '#ffc933', text: '#15161a', prize: 'Рыжий кот официально требует 10 минут почёсываний за ухом.' },
  { label: 'Шедевр', color: '#4de09d', text: '#15161a', prize: 'Время нарисовать что-нибудь безумно крутое чисто для себя.' },
  { label: 'Outlast', color: '#15161a', text: '#25ff5c', prize: 'Запусти Outlast в темноте и постарайся не поседеть.' },
  { label: 'Торт на 20', color: '#ff9ec7', text: '#15161a', prize: 'Съешь самый вкусный кусок торта — сегодня юбилей, всё можно!' },
  { label: 'Свидание', color: '#2f6bff', text: '#fff', prize: 'Ой, а это вообще кто подкрутил? Выпал пункт «погулять»!' }
]

const angle = ref(0)
const spinning = ref(false)
const result = ref<typeof slices[0] | null>(null)

function spin() {
  if (spinning.value) return
  spinning.value = true
  result.value = null
  playPop(460)
  const extra = 1440 + Math.floor(Math.random() * 360)
  angle.value += extra

  window.setTimeout(() => {
    const norm = (360 - (angle.value % 360)) % 360
    const idx = Math.floor(norm / 60) % slices.length
    result.value = slices[idx]
    spinning.value = false
    playWin()
  }, 3400)
}
</script>

<template>
  <section id="wheel" class="wheel-section curve-top">
    <div class="container">
      <span class="chip mono">МИНИ-ИГРА #4 // РУЛЕТКА</span>
      <h2 class="w-title display-font">КОЛЕСО <span>20-ЛЕТИЯ</span></h2>
      <p class="w-sub">Крути, чтобы узнать, как официально отметить юбилей (всё без подкрутки, честно).</p>

      <div class="wheel-layout">
        <div class="wheel-wrap">
          <div class="pointer">▼</div>
          <div
            class="wheel"
            :style="{
              transform: `rotate(${angle}deg)`,
              background: `conic-gradient(
                ${slices[0].color} 0deg 60deg,
                ${slices[1].color} 60deg 120deg,
                ${slices[2].color} 120deg 180deg,
                ${slices[3].color} 180deg 240deg,
                ${slices[4].color} 240deg 300deg,
                ${slices[5].color} 300deg 360deg
              )`
            }"
          >
            <div
              v-for="(s, i) in slices"
              :key="s.label"
              class="slice-lbl mono"
              :style="{
                transform: `rotate(${i * 60 + 30}deg) translateY(-102px)`,
                color: s.text
              }"
            >
              {{ s.label }}
            </div>
            <div class="hub display-font">20</div>
          </div>
        </div>

        <div class="result-panel">
          <div v-if="result" class="prize-card" :style="{ background: result.color, color: result.text }">
            <div class="mono tiny">ВЫПАЛО:</div>
            <div class="prize-title display-font">{{ result.label }}</div>
            <p class="prize-text">{{ result.prize }}</p>
          </div>
          <div v-else class="prize-card empty">
            <div class="prize-title display-font">ЖМИ КРУТИТЬ</div>
            <p class="prize-text">
              {{ spinning ? 'Барабан крутится...' : 'На кону — идеальный план на день рождения!' }}
            </p>
          </div>

          <button class="pill-btn tomato big-spin" :disabled="spinning" @click="spin">
            {{ spinning ? 'Крутим...' : '🎰 Крутить колесо!' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wheel-section {
  background: var(--lavender);
  padding: 110px 24px 120px;
}
.container {
  max-width: 1080px;
  margin: 0 auto;
  text-align: center;
}
.chip {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  background: var(--ink);
  color: #fff;
  padding: 5px 12px;
  border-radius: 999px;
  margin-bottom: 12px;
}
.w-title {
  margin: 0;
  font-size: clamp(58px, 11vw, 128px);
  color: var(--ink);
}
.w-title span {
  color: var(--tomato);
}
.w-sub {
  margin: 12px auto 38px;
  max-width: 560px;
  font-size: 16px;
  font-weight: 600;
}
.wheel-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 36px;
  align-items: center;
}
.wheel-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pointer {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 38px;
  color: var(--tomato);
  text-shadow: 0 3px 0 var(--ink);
  z-index: 10;
}
.wheel {
  position: relative;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  border: 6px solid var(--ink);
  box-shadow: 10px 10px 0 var(--ink);
  transition: transform 3.4s cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}
.slice-lbl {
  position: absolute;
  font-size: 11px;
  font-weight: 800;
  text-align: center;
  width: 90px;
  pointer-events: none;
}
.hub {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: #fff;
  border: 5px solid var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34px;
  color: var(--ink);
  z-index: 5;
}
.result-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-items: center;
}
.prize-card {
  width: 100%;
  min-height: 200px;
  border-radius: 28px;
  border: 4px solid var(--ink);
  box-shadow: 8px 8px 0 var(--ink);
  padding: 28px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: left;
}
.prize-card.empty {
  background: #fff;
  color: var(--ink);
}
.tiny {
  font-size: 12px;
  font-weight: 800;
  opacity: 0.85;
  margin-bottom: 6px;
}
.prize-title {
  font-size: clamp(44px, 6vw, 64px);
}
.prize-text {
  margin: 12px 0 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
}
.big-spin {
  width: 100%;
  padding: 16px;
  font-size: 18px;
}
@media (max-width: 820px) {
  .wheel-layout { grid-template-columns: 1fr; }
  .wheel { width: 290px; height: 290px; }
}
</style>
