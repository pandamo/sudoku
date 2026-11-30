<script setup>
import { computed, ref } from 'vue';
import { gameStore } from './store/gameStore.js';
import HomeView from './views/HomeView.vue';
import GameView from './views/GameView.vue';
import SettingsModal from './components/SettingsModal.vue';

const currentView = ref('home');
const settingsOpen = ref(false);
const gameViewRef = ref(null);

const hueRotateStyle = computed(() => {
  const deg = gameStore.state.settings.hueRotate || 0;
  return deg ? { filter: `hue-rotate(${deg}deg)` } : {};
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

function handleStartRandom(star) {
  const started = gameStore.startRandomLevel(star);
  if (started) {
    currentView.value = 'game';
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
    <div
      class="min-h-[100dvh] w-full"
      :style="hueRotateStyle"
    >
      <HomeView
        v-if="currentView === 'home'"
        :store="gameStore"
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
    </div>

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
