<script setup lang="ts">
import { ref } from 'vue'

const { soundEnabled, toggleSound, playPop } = useSound()

const introDone = ref(false)
const captchaPassed = ref(false)

// Click-to-ripple Hero palettes inspired by lazarov.ru
const palettes = [
  { bg: '#ff9ec7', title: '#ff4726', sub: '#15161a' },
  { bg: '#ffc933', title: '#2f6bff', sub: '#15161a' },
  { bg: '#4de09d', title: '#15161a', sub: '#15161a' },
  { bg: '#c7b4ff', title: '#ff4726', sub: '#15161a' },
  { bg: '#15161a', title: '#25ff5c', sub: '#ffffff' }
]
const palIdx = ref(0)
const ripple = ref<{ x: number; y: number; color: string; key: number } | null>(null)

function onHeroClick(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  const next = (palIdx.value + 1) % palettes.length
  palIdx.value = next
  ripple.value = {
    x: e.clientX - r.left,
    y: e.clientY - r.top,
    color: palettes[next].bg,
    key: Date.now()
  }
  playPop(380 + next * 70)
}
</script>

<template>
  <div class="site-root">
    <!-- Curtain intro -->
    <CurtainIntro @done="introDone = true" />

    <!-- Hilarious blocking captcha -->
    <AnnoyingCaptcha v-if="introDone && !captchaPassed" @passed="captchaPassed = true" />

    <!-- Floating dark pill navbar -->
    <nav class="navbar">
      <a href="#top" class="brand mono">НЮША/20</a>
      <div class="nav-links">
        <a href="#outlast">Outlast</a>
        <a href="#games">Игры</a>
        <a href="#facts">Факты</a>
        <a href="#wheel">Колесо</a>
      </div>
      <button class="pill-btn sound-btn" @click="toggleSound" :title="soundEnabled ? 'Выключить звук' : 'Включить звук'">
        {{ soundEnabled ? '🔊' : '🔇' }}
      </button>
    </nav>

    <!-- HERO with click-to-ripple color wave -->
    <header
      id="top"
      class="hero"
      :style="{
        background: palettes[palIdx].bg,
        color: palettes[palIdx].title
      }"
      @click="onHeroClick"
    >
      <div
        v-if="ripple"
        :key="ripple.key"
        class="ripple-wave"
        :style="{
          left: `${ripple.x}px`,
          top: `${ripple.y}px`,
          background: ripple.color
        }"
      />

      <div class="hero-content">
        <div class="eyebrow mono" :style="{ color: palettes[palIdx].sub }">
          ОФИЦИАЛЬНОЕ РАССЛЕДОВАНИЕ · ЖМИ НА ФОН, ЧТОБЫ МЕНЯТЬ ЦВЕТ
        </div>

        <h1 class="hero-title display-font">
          <span class="glitch">НЮША</span><br>
          <span class="twist">(АННА?!)</span><br>
          <span>20 ЛЕТ!</span>
        </h1>

        <div class="hero-toys">
          <div class="toy-float left">
            <ModelToy
              src="/models/ginger_cat.glb"
              :size="250"
              :quotes="[
                'Мяу! Потрогай меня!',
                'С днём рождения, хозяйка!',
                '20 лет — пора праздновать!',
                'Фэнтези не одобряю.'
              ]"
            />
          </div>
          <div class="toy-float right">
            <ModelToy
              src="/models/cake_20.glb"
              :size="220"
              :quotes="[
                'С юбилеем! Двадцатка!',
                'Свечки горят ярко!',
                'Загадай самое крутое желание!'
              ]"
            />
          </div>
        </div>

        <div class="hero-actions" @click.stop>
          <a href="#outlast" class="pill-btn tomato big-cta">Погнали играть ↓</a>
          <button class="pill-btn white" @click="captchaPassed = false">
            Пройти капчу снова
          </button>
        </div>
      </div>
    </header>

    <main>
      <OutlastGame />
      <JobCatchGame />
      <ArtAndCinema />
      <BirthdayWheel />
    </main>

    <ToyPileFooter />
  </div>
</template>

<style scoped>
.site-root {
  min-height: 100vh;
}
.navbar {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 500;
  background: rgba(21, 22, 26, 0.92);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  padding: 6px 8px 6px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.25);
  max-width: calc(100vw - 24px);
}
.brand {
  color: var(--yellow);
  font-weight: 800;
  font-size: 13px;
  text-decoration: none;
  white-space: nowrap;
}
.nav-links {
  display: flex;
  gap: 4px;
}
.nav-links a {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  font-size: 13px;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 999px;
  transition: background 0.16s, color 0.16s;
  white-space: nowrap;
}
.nav-links a:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.sound-btn {
  padding: 7px 12px;
  font-size: 15px;
  background: rgba(255, 255, 255, 0.1);
}

.hero {
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 110px 24px 120px;
  overflow: hidden;
  cursor: pointer;
  transition: background 0.5s ease;
}
.ripple-wave {
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  transform: translate(-50%, -50%) scale(0);
  pointer-events: none;
  animation: rippleExpand 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes rippleExpand {
  to { transform: translate(-50%, -50%) scale(160); opacity: 0; }
}
.hero-content {
  position: relative;
  z-index: 2;
  max-width: 1160px;
  width: 100%;
  text-align: center;
}
.eyebrow {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin-bottom: 18px;
  opacity: 0.85;
}
.hero-title {
  margin: 0;
  font-size: clamp(82px, 17vw, 220px);
  line-height: 0.78;
  user-select: none;
}
.twist {
  display: inline-block;
  font-size: 0.72em;
  transform: rotate(-3deg);
  margin: 8px 0;
}
.hero-toys {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(16px, 8vw, 120px);
  margin: -18px auto 14px;
  flex-wrap: wrap;
}
.toy-float.left {
  animation: floatSlow 4.2s ease-in-out infinite;
}
.toy-float.right {
  animation: floatSlow 4.8s ease-in-out infinite reverse;
}
.hero-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}
.big-cta {
  padding: 14px 28px;
  font-size: 16px;
}

@media (max-width: 640px) {
  .nav-links { display: none; }
  .hero-toys { gap: 4px; margin-top: 8px; }
}
</style>
