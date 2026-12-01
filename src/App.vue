<script setup>
import { ref, watchEffect } from 'vue';
import { gameStore } from './store/gameStore.js';
import HomeView from './views/HomeView.vue';
import GameView from './views/GameView.vue';
import SettingsModal from './components/SettingsModal.vue';

const currentView = ref('home');
const settingsOpen = ref(false);
const isGeneratingRandom = ref(false);
const gameViewRef = ref(null);

watchEffect(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty(
      '--theme-hue',
      String(gameStore.state.settings.hueRotate || 0)
    );
  }
});

function handleContinueGame() {
  if (!gameStore.state.activeGame) return;
  currentView.value = 'game';
}

function handleStartLevel(star, level) {
  const started = gameStore.startFixedLevel(star, level);
  if (started) {
    currentView.value = 'game';
  }
}

async function handleStartRandom(star) {
  if (isGeneratingRandom.value) return;
  isGeneratingRandom.value = true;
  try {
    const started = await gameStore.startRandomLevel(star);
    if (started) {
      currentView.value = 'game';
    }
  } finally {
    isGeneratingRandom.value = false;
  }
}

function handleRestartGame() {
  settingsOpen.value = false;
  if (gameViewRef.value) {
    gameViewRef.value.resetLocalGame();
  }
}
</script>

<template>
  <div class="min-h-[100dvh] w-full bg-light-surface text-light-on-surface relative">
    <HomeView
      v-if="currentView === 'home'"
      :store="gameStore"
      :generating-random="isGeneratingRandom"
      @open-settings="settingsOpen = true"
      @continue-game="handleContinueGame"
      @start-level="handleStartLevel"
      @start-random="handleStartRandom"
    />

    <GameView
      v-else
      ref="gameViewRef"
      :store="gameStore"
      :is-paused="settingsOpen"
      @open-settings="settingsOpen = true"
      @go-home="currentView = 'home'"
    />

    <SettingsModal
      :open="settingsOpen"
      :hue-rotate="gameStore.state.settings.hueRotate"
      :in-game="currentView === 'game'"
      @close="settingsOpen = false"
      @update:hue-rotate="gameStore.setHueRotate"
      @restart="handleRestartGame"
    />
  </div>
</template>
