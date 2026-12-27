<script setup lang="ts">
import { ref, computed } from 'vue'

const { playPop, playError, playWin, playPurr } = useSound()

// Brand-new mini-game: Rapid-fire "УГАДАЙ, ЧТО НЕ ФЭНТЕЗИ" movie duel!
const rounds = [
  {
    a: { title: 'Остров проклятых', tag: 'психотриллер', good: true },
    b: { title: 'Эльф и кристалл судьбы', tag: 'кринж', good: false }
  },
  {
    a: { title: 'Гном ищет кольцо 4 часа', tag: 'кринж', good: false },
    b: { title: 'Бойцовский клуб', tag: 'классика', good: true }
  },
  {
    a: { title: 'Исчезнувшая', tag: 'саспенс', good: true },
    b: { title: 'Школа магии и сов', tag: 'кринж', good: false }
  },
  {
    a: { title: 'Дракон по имени Игнат', tag: 'кринж', good: false },
    b: { title: 'Молчание ягнят', tag: 'база', good: true }
  },
  {
    a: { title: 'Начало (кто вообще спит?)', tag: 'мозголом', good: true },
    b: { title: 'Избранный в 14 лет', tag: 'кринж', good: false }
  }
]

const step = ref(0)
const score = ref(0)
const wrongFlash = ref(false)
const feedback = ref('Выбери нормальный фильм, а не фэнтези:')

const finished = computed(() => step.value >= rounds.length)

function pickMovie(opt: { title: string; good: boolean }) {
  if (finished.value) return
  if (!opt.good) {
    playError()
    wrongFlash.value = true
    feedback.value = `«${opt.title}»?! Серьёзно? Попробуй ещё раз.`
    window.setTimeout(() => { wrongFlash.value = false }, 380)
    return
  }
  playPop(560 + step.value * 70)
  score.value++
  step.value++
  if (step.value >= rounds.length) {
    playWin()
    feedback.value = '5 из 5! Вкус к кино подтверждён, фэнтези изгнано.'
  } else {
    feedback.value = 'Верно! Дальше:'
  }
}

function restartQuiz() {
  step.value = 0
  score.value = 0
  feedback.value = 'Выбери нормальный фильм, а не фэнтези:'
  playPop(420)
}

// Pet the ginger cat counter
const pets = ref(0)
const catMsgs = [
  'муррр...',
  'одобряет отсутствие фэнтези',
  'требует паштет',
  'передаёт привет Нюше (Анне)',
  'спит, не мешай (но гладь)'
]
function petCat() {
  pets.value++
  playPurr()
}
</script>

<template>
  <section id="games" class="games-section curve-top">
    <div class="container">
      <div class="games-grid">
        <!-- Movie duel mini-game -->
        <div class="card yellow" :class="{ shake: wrongFlash }">
          <span class="chip mono">МИНИ-ИГРА #2 // КИНО-ДУЭЛЬ</span>
          <h3 class="card-title display-font">ФИЛЬМ ИЛИ<br>ФЭНТЕЗИ?</h3>
          <p class="card-sub">{{ feedback }}</p>

          <div class="duel-arena">
            <div v-if="finished" class="win-box">
              <div class="win-emoji">🎬</div>
              <div class="win-title display-font">БАЗА! 5/5</div>
              <button class="pill-btn tomato" @click="restartQuiz">Ещё раз</button>
            </div>
            <div v-else class="duel-btns">
              <button class="movie-btn" @click="pickMovie(rounds[step].a)">
                <span class="m-title">{{ rounds[step].a.title }}</span>
              </button>
              <span class="vs display-font">VS</span>
              <button class="movie-btn" @click="pickMovie(rounds[step].b)">
                <span class="m-title">{{ rounds[step].b.title }}</span>
              </button>
            </div>
          </div>
          <div class="meta mono">Раунд: {{ Math.min(step + 1, rounds.length) }} / {{ rounds.length }} · Счёт: {{ score }}</div>
        </div>

        <!-- Pet the ginger cat -->
        <div class="card mint">
          <span class="chip mono">МИНИ-ИГРА #3 // АНТИСТРЕСС</span>
          <h3 class="card-title display-font">ПОГЛАДЬ<br>РЫЖЕГО</h3>
          <p class="card-sub">
            Покрути или потыкай 3D-кота из Blender — он мурчит (со звуком!).
          </p>

          <div class="cat-stage">
            <ModelToy
              src="/models/ginger_cat.glb"
              :size="230"
              :quotes="[
                'Муррр! С 20-летием!',
                'Нюша? Анна? Главное — корми!',
                'Ты вообще видела, какой я глянцевый?',
                'Фэнтези — отстой, кис-кис — топ!'
              ]"
              @poke="petCat"
            />
          </div>
          <div class="cat-foot">
            <span class="counter display-font">{{ pets }}</span>
            <span class="mono">{{ catMsgs[pets % catMsgs.length] }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.games-section {
  background: var(--paper);
  padding: 110px 24px 100px;
}
.container {
  max-width: 1140px;
  margin: 0 auto;
}
.games-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px;
}
.card {
  border-radius: 34px;
  padding: 32px;
  border: 4px solid var(--ink);
  box-shadow: 10px 10px 0 var(--ink);
  display: flex;
  flex-direction: column;
}
.card.yellow {
  background: var(--yellow);
  transform: rotate(-1.2deg);
}
.card.mint {
  background: var(--mint);
  transform: rotate(1.1deg);
}
.card.shake {
  animation: shakeX 0.34s ease;
}
@keyframes shakeX {
  0%, 100% { transform: rotate(-1.2deg) translateX(0); }
  25% { transform: rotate(-1.2deg) translateX(-10px); }
  65% { transform: rotate(-1.2deg) translateX(10px); }
}
.chip {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  background: var(--ink);
  color: #fff;
  padding: 5px 12px;
  border-radius: 999px;
  align-self: flex-start;
  margin-bottom: 14px;
}
.card-title {
  margin: 0;
  font-size: clamp(52px, 6vw, 76px);
  color: var(--ink);
}
.card-sub {
  margin: 12px 0 18px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  min-height: 44px;
}
.duel-arena {
  position: relative;
  min-height: 220px;
  background: rgba(255, 255, 255, 0.72);
  border: 3px dashed var(--ink);
  border-radius: 24px;
  padding: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.duel-btns {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  align-items: center;
}
.movie-btn {
  width: 100%;
  background: #fff;
  color: var(--ink);
  border: 3px solid var(--ink);
  border-radius: 18px;
  padding: 16px 18px;
  font-weight: 800;
  font-size: 16px;
  cursor: pointer;
  box-shadow: 4px 4px 0 var(--ink);
  transition: transform 0.14s, background 0.14s;
}
.movie-btn:hover {
  background: var(--pink);
  transform: translateY(-2px);
}
.vs {
  font-size: 28px;
  color: var(--tomato);
}
.win-box {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.win-emoji { font-size: 48px; }
.win-title { font-size: 48px; color: var(--ink); }
.meta {
  margin-top: 14px;
  font-size: 12px;
  font-weight: 700;
}
.cat-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 230px;
}
.cat-foot {
  margin-top: auto;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.65);
  border: 2.5px solid var(--ink);
  border-radius: 18px;
  padding: 10px 18px;
}
.counter {
  font-size: 44px;
  color: var(--tomato);
}
@media (max-width: 820px) {
  .games-grid { grid-template-columns: 1fr; }
  .card.yellow, .card.mint { transform: none; }
}
</style>
