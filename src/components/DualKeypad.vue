<script setup>
const props = defineProps({
  remainingCounts: {
    type: Array,
    required: true,
  },
  validCandidates: {
    type: Object,
    default: null,
  },
  selectedCellNotes: {
    type: Array,
    default: () => [],
  },
  selectedCellValue: {
    type: Number,
    default: 0,
  },
  isEditableSelected: {
    type: Boolean,
    default: false,
  },
  activeHighlightDigit: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['press-normal', 'press-note']);

function isNormalEnabled(n) {
  if (props.isEditableSelected) {
    const canPlace = props.validCandidates ? props.validCandidates.has(n) : true;
    const isCurrentVal = props.selectedCellValue === n;
    const hasRemaining = props.remainingCounts[n] > 0;
    return isCurrentVal || (canPlace && hasRemaining);
  }
  // When no editable cell is selected, allow clicking 1..9 to highlight matching digits/notes
  return true;
}

function isNoteEnabled(n) {
  if (!props.isEditableSelected) return false;
  return props.validCandidates ? props.validCandidates.has(n) : true;
}

function hasNote(n) {
  return props.isEditableSelected && props.selectedCellNotes.includes(n);
}
</script>

<template>
  <div class="grid grid-cols-2 gap-sm" role="group" aria-label="数字与笔记双键盘">
    <!-- Left 3x3: Confirm number keypad -->
    <div class="bg-light-surface-container-low rounded-md p-xs border border-border-default">
      <div id="numpad-normal" class="grid grid-cols-3 gap-xs" role="group" aria-label="填数键盘 1 到 9">
        <button
          v-for="n in 9"
          :key="`normal-${n}`"
          type="button"
          :disabled="!isNormalEnabled(n)"
          :aria-label="`填入或高亮数字 ${n}`"
          class="aspect-square w-full flex items-center justify-center rounded-sm border transition-all duration-tap-feedback ease-tap-feedback focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline"
          :class="[
            !isNormalEnabled(n)
              ? 'bg-light-surface-container-lowest border-border-disabled text-light-outline/40 opacity-35 cursor-not-allowed'
              : (isEditableSelected && selectedCellValue === n) || (!isEditableSelected && activeHighlightDigit === n)
                ? 'bg-light-primary-container border-light-primary text-light-on-primary-container active:scale-95 shadow-sm'
                : 'bg-light-surface-container-lowest border-border-default text-light-on-surface hover:bg-light-surface-container active:scale-95',
          ]"
          @click="emit('press-normal', n)"
        >
          <span class="font-headline text-headline-md leading-none tabular-nums">{{ n }}</span>
        </button>
      </div>
    </div>

    <!-- Right 3x3: Candidate note keypad -->
    <div class="bg-light-surface-container-low rounded-md p-xs border border-border-default">
      <div id="numpad-notes" class="grid grid-cols-3 gap-xs" role="group" aria-label="笔记键盘 1 到 9">
        <button
          v-for="n in 9"
          :key="`note-${n}`"
          type="button"
          :disabled="!isNoteEnabled(n)"
          :aria-label="`标记候选数字 ${n}`"
          :aria-pressed="hasNote(n)"
          class="aspect-square w-full flex items-center justify-center rounded-sm border transition-all duration-tap-feedback ease-tap-feedback focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :class="[
            !isNoteEnabled(n)
              ? 'bg-light-surface-container-lowest border-border-disabled text-light-outline/40 opacity-35 cursor-not-allowed'
              : hasNote(n)
                ? 'bg-accent-container/80 border-accent/60 text-on-accent-container active:scale-95'
                : 'bg-light-surface-container-lowest border-border-default text-on-accent-container hover:bg-accent-container/40 active:scale-95',
          ]"
          @click="emit('press-note', n)"
        >
          <span class="relative inline-flex items-start font-headline text-headline-md leading-none tabular-nums">
            <span>{{ n }}</span>
            <!-- Circle indicator positioned at left: 0.7em, top: 0 -->
            <span
              class="absolute left-[0.7em] top-0 inline-block w-[6px] h-[6px] rounded-full border bg-transparent border-current"
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
