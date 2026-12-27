<script setup lang="ts">
import { onMounted, ref } from 'vue'

const emit = defineEmits<{ (e: 'done'): void }>()

const words = [
  { text: 'НЮША', color: '#ff9ec7' },
  { text: 'АННА?!', color: '#25ff5c' },
  { text: '20 ЛЕТ', color: '#ffc933' },
  { text: 'ЮБИЛЕЙ', color: '#ff4726' }
]
const idx = ref(0)
const lifting = ref(false)
const gone = ref(false)

onMounted(() => {
  const timer = window.setInterval(() => {
    if (idx.value < words.length - 1) {
      idx.value++
    } else {
      window.clearInterval(timer)
      window.setTimeout(() => {
        lifting.value = true
        window.setTimeout(() => {
          gone.value = true
          emit('done')
        }, 720)
      }, 420)
    }
  }, 560)
})
</script>

<template>
  <div v-if="!gone" class="curtain" :class="{ lifting }">
    <div class="curtain-inner">
      <div class="tiny mono">LOADING SURPRISE... {{ Math.min(100, (idx + 1) * 25) }}%</div>
      <div
        :key="idx"
        class="word display-font"
        :style="{ color: words[idx].color }"
      >
        {{ words[idx].text }}
      </div>
      <div class="sub mono">
        <span v-if="idx === 1">подождите... это вообще законно?</span>
        <span v-else-if="idx === 2">двадцатка официально пробита</span>
        <span v-else>&nbsp;</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.curtain {
  position: fixed;
  inset: 0;
  background: var(--ink);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  clip-path: ellipse(140% 100% at 50% 0%);
  transition: transform 0.72s cubic-bezier(0.76, 0, 0.24, 1);
}
.curtain.lifting {
  transform: translateY(-115%);
}
.curtain-inner {
  text-align: center;
  padding: 24px;
}
.tiny {
  color: rgba(255, 255, 255, 0.45);
  font-size: 13px;
  letter-spacing: 0.14em;
  margin-bottom: 18px;
}
.word {
  font-size: clamp(84px, 22vw, 240px);
  animation: wordPop 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}
.sub {
  margin-top: 18px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}
@keyframes wordPop {
  from { opacity: 0; transform: translateY(42px) scale(0.92); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
