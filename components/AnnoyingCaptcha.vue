<script setup lang="ts">
import { ref, computed } from 'vue'

const emit = defineEmits<{ (e: 'passed'): void }>()
const { playPop, playError, playWin } = useSound()

const stage = ref<1 | 2 | 3>(1)
const message = ref('')
const shaking = ref(false)
const clickedTiles = ref<number[]>([])

// 6-tile photo captcha using her actual cropped photos + 1 hilarious fantasy decoy!
const tiles = [
  { id: 0, img: '/photos/photo-1.jpg', isAnna: true, label: '' },
  { id: 1, img: '/photos/photo-2.jpg', isAnna: true, label: '' },
  { id: 2, img: '', emoji: '🧙‍♂️', isAnna: false, label: 'Какой-то эльф\nиз фэнтези' },
  { id: 3, img: '/photos/photo-3.jpg', isAnna: true, label: '' },
  { id: 4, img: '/photos/photo-4.jpg', isAnna: true, label: '' },
  { id: 5, img: '/photos/photo-5.jpg', isAnna: true, label: '' }
]

const selectedAnnaCount = computed(() =>
  clickedTiles.value.filter(i => tiles[i].isAnna).length
)

function triggerShake(msg: string) {
  playError()
  message.value = msg
  shaking.value = false
  requestAnimationFrame(() => { shaking.value = true })
}

function toggleTile(i: number) {
  const t = tiles[i]
  if (!t.isAnna) {
    triggerShake('ФУ! ЭТО ФЭНТЕЗИ! БАН НА 1000 ЛЕТ.')
    return
  }
  if (clickedTiles.value.includes(i)) {
    clickedTiles.value = clickedTiles.value.filter(x => x !== i)
    playPop(340)
  } else {
    clickedTiles.value.push(i)
    playPop(520 + selectedAnnaCount.value * 55)
    message.value = selectedAnnaCount.value === 5
      ? 'Все 5 Нюш найдены! Подозрительно точно...'
      : `Найдено ${selectedAnnaCount.value} из 5`
  }
}

function verifyPhotos() {
  if (selectedAnnaCount.value < 5) {
    triggerShake(`Выбраны не все! Осталось ещё ${5 - selectedAnnaCount.value}.`)
    return
  }
  playWin()
  message.value = ''
  stage.value = 2
}

const nameAnswers = [
  { text: 'Кока-Кола (с газом)', right: false, msg: 'Почти, но это кодовое имя из анкеты.' },
  { text: 'Властелин Колец: Братство Кота', right: false, msg: 'Какое ещё фэнтези?! Пересдавай.' },
  { text: 'Анна (главный плот-твист вчерашнего дня)', right: true, msg: 'ВОТ ОНО! Нюша = Анна. Мир больше не прежний.' },
  { text: 'Камера с ночным видением', right: false, msg: 'В темноте похожа, но нет.' }
]

function pickName(opt: { text: string; right: boolean; msg: string }) {
  if (!opt.right) {
    triggerShake(opt.msg)
    return
  }
  playWin()
  message.value = opt.msg
  window.setTimeout(() => {
    message.value = ''
    stage.value = 3
  }, 950)
}

// Stage 3: slower, more readable dodging button!
const dodges = ref(0)
const btnPos = ref({ x: 0, y: 0 })
const isDodging = ref(false)
const dodgeInsults = [
  'Опа, убежала! Лови.',
  'Не так быстро, это тебе не скролл тиктока.',
  'Ещё чуть-чуть, ты почти догнала.',
  'Ладно, 4-й раз последний, честно!',
  'Окей, ты победила. Забирай!'
]

function onRunawayHover() {
  if (dodges.value >= 4 || isDodging.value) return
  isDodging.value = true
  // Short delay so the user actually sees the button pause before gliding away
  window.setTimeout(() => {
    dodges.value++
    playError()
    btnPos.value = {
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 86
    }
    message.value = dodgeInsults[dodges.value - 1]
    window.setTimeout(() => { isDodging.value = false }, 560)
  }, 240)
}

function finishCaptcha() {
  if (dodges.value < 4) {
    onRunawayHover()
    return
  }
  playWin()
  emit('passed')
}
</script>

<template>
  <div class="captcha-backdrop">
    <div class="captcha-card" :class="{ shake: shaking }" @animationend="shaking = false">
      <div class="captcha-head">
        <div>
          <div class="tiny mono">reCAPTCHA // ПРОВЕРКА НА НЮШУ v20.0</div>
          <h2 class="title display-font">
            <span v-if="stage === 1">НАЙДИ НЮШУ</span>
            <span v-else-if="stage === 2">КТО ТЫ?</span>
            <span v-else>НУ ЖМИ УЖЕ</span>
          </h2>
        </div>
        <div class="badge mono">{{ stage }}/3</div>
      </div>

      <!-- Stage 1: Photo Grid -->
      <div v-if="stage === 1" class="stage">
        <p class="prompt">
          Выберите <strong>все квадраты с именинницей</strong> (и не трогайте лишнего):
        </p>
        <div class="grid">
          <button
            v-for="(t, i) in tiles"
            :key="t.id"
            class="tile"
            :class="{ selected: clickedTiles.includes(i), decoy: !t.isAnna }"
            @click="toggleTile(i)"
          >
            <img v-if="t.img" :src="t.img" alt="фото" draggable="false" />
            <div v-else class="decoy-box">
              <span class="emoji">{{ t.emoji }}</span>
              <span class="lbl">{{ t.label }}</span>
            </div>
            <span v-if="clickedTiles.includes(i)" class="check">✓</span>
          </button>
        </div>
        <p v-if="message" class="err mono" :class="{ good: selectedAnnaCount === 5 }">{{ message }}</p>
        <button class="pill-btn tomato full" @click="verifyPhotos">
          Подтвердить ({{ selectedAnnaCount }}/5) →
        </button>
      </div>

      <!-- Stage 2: Name twist -->
      <div v-else-if="stage === 2" class="stage">
        <p class="prompt">
          Докажите, что вы не бот. <strong>Как на самом деле зовут Нюшу?</strong>
        </p>
        <div class="options">
          <button
            v-for="(opt, i) in nameAnswers"
            :key="i"
            class="opt-btn"
            :class="{ ok: opt.right && message === opt.msg }"
            @click="pickName(opt)"
          >
            {{ opt.text }}
          </button>
        </div>
        <p v-if="message" class="err mono" :class="{ good: message.includes('ВОТ ОНО') }">{{ message }}</p>
      </div>

      <!-- Stage 3: Dodging button -->
      <div v-else class="stage stage3">
        <p class="prompt">
          Последний тест на терпение: просто нажми <strong>«ЗАБРАТЬ ПОДАРОК»</strong>.<br>
          <span class="muted">(кнопка слегка нервничает перед твоим 20-летием)</span>
        </p>
        <div class="arena">
          <button
            class="pill-btn tomato big-btn"
            :style="{ transform: `translate(${btnPos.x}px, ${btnPos.y}px)` }"
            @mouseenter="onRunawayHover"
            @click="finishCaptcha"
          >
            {{ dodges >= 4 ? 'ЛАДНО, ЖМИ! →' : 'ЗАБРАТЬ ПОДАРОК' }}
          </button>
        </div>
        <p v-if="message" class="err mono">{{ message }}</p>
      </div>

      <div class="captcha-foot mono">
        <span>🛡️ одобрено рыжим котом</span>
        <button class="skip-link" @click="emit('passed')">пропустить</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.captcha-backdrop {
  position: fixed;
  inset: 0;
  z-index: 900;
  background: radial-gradient(circle at 20% 20%, #ff9ec7 0%, #c7b4ff 48%, #15161a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.captcha-card {
  width: min(560px, 100%);
  background: #fff;
  border: 4px solid var(--ink);
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 28px 70px rgba(21, 22, 26, 0.45), 10px 10px 0 var(--ink);
}
.captcha-card.shake {
  animation: shakeX 0.34s ease;
}
@keyframes shakeX {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-10px) rotate(-0.5deg); }
  45% { transform: translateX(10px) rotate(0.5deg); }
  70% { transform: translateX(-6px); }
}
.captcha-head {
  background: var(--blue);
  color: #fff;
  padding: 18px 24px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  border-bottom: 4px solid var(--ink);
}
.tiny {
  font-size: 11px;
  opacity: 0.88;
  letter-spacing: 0.08em;
}
.title {
  margin: 6px 0 0;
  font-size: clamp(42px, 8vw, 60px);
}
.badge {
  background: var(--yellow);
  color: var(--ink);
  font-weight: 800;
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 2px solid var(--ink);
}
.stage {
  padding: 20px 22px 16px;
}
.prompt {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.45;
  color: var(--ink);
}
.muted {
  color: #666;
  font-size: 13px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.tile {
  position: relative;
  aspect-ratio: 1 / 1.02;
  background: var(--paper);
  border: 3px solid var(--ink);
  border-radius: 14px;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.14s, border-color 0.14s;
}
.tile:hover {
  transform: scale(1.03);
}
.tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.tile.selected {
  border-color: var(--blue);
  box-shadow: 0 0 0 3px var(--blue);
  transform: scale(0.94);
}
.tile.selected img {
  opacity: 0.78;
}
.check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--blue);
  color: #fff;
  font-weight: 900;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
}
.decoy-box {
  width: 100%;
  height: 100%;
  background: #ffe1dc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  gap: 6px;
}
.emoji { font-size: 38px; }
.lbl {
  font-size: 11px;
  font-weight: 800;
  line-height: 1.2;
  white-space: pre-line;
  color: var(--ink);
}
.err {
  margin: 12px 0 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--tomato);
  text-align: center;
}
.err.good {
  color: #0b8a4b;
}
.full {
  width: 100%;
  margin-top: 12px;
  padding: 13px;
  font-size: 15px;
}
.options {
  display: grid;
  gap: 10px;
}
.opt-btn {
  text-align: left;
  background: var(--paper);
  border: 2.5px solid var(--ink);
  border-radius: 14px;
  padding: 13px 16px;
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
  transition: transform 0.14s, background 0.14s;
}
.opt-btn:hover {
  background: var(--yellow);
  transform: translateX(4px);
}
.opt-btn.ok {
  background: var(--mint);
}
.arena {
  height: 165px;
  background: var(--paper);
  border: 2.5px dashed var(--ink);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}
.big-btn {
  padding: 14px 26px;
  font-size: 16px;
  transition: transform 0.62s cubic-bezier(0.22, 1, 0.36, 1);
}
.captcha-foot {
  border-top: 2px solid #eee;
  padding: 10px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #777;
}
.skip-link {
  background: none;
  border: none;
  color: #999;
  font-size: 11px;
  text-decoration: underline;
  cursor: pointer;
}
.skip-link:hover {
  color: var(--ink);
}
</style>
