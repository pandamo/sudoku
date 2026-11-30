<script setup>
import { computed } from 'vue';
import { hasConflict } from '../core/sudokuEngine.js';

const props = defineProps({
  givens: {
    type: Array,
    required: true,
  },
  values: {
    type: Array,
    required: true,
  },
  notes: {
    type: Array,
    required: true,
  },
  selected: {
    type: Object,
    default: null,
  },
  activeHighlightDigit: {
    type: Number,
    default: 0,
  },
});

const emit = defineEmits(['select-cell']);

const selBr = computed(() => (props.selected ? Math.floor(props.selected.r / 3) : -1));
const selBc = computed(() => (props.selected ? Math.floor(props.selected.c / 3) : -1));

function getCellState(br, bc, dr, dc) {
  const r = br * 3 + dr;
  const c = bc * 3 + dc;
  const isGiven = props.givens[r][c] !== 0;
  const val = props.values[r][c];
  const cellNotes = props.notes[r][c] || [];

  const isSelected = Boolean(props.selected && props.selected.r === r && props.selected.c === c);
  const isSelectedEmpty = Boolean(
    props.selected && props.values[props.selected.r][props.selected.c] === 0
  );
  const isPeer = Boolean(
    isSelectedEmpty &&
      !isSelected &&
      (props.selected.r === r || props.selected.c === c || (selBr.value === br && selBc.value === bc))
  );
  const isSameVal = props.activeHighlightDigit !== 0 && val === props.activeHighlightDigit;
  const isError = !isGiven && val !== 0 && hasConflict(props.values, r, c, val);

  return {
    r,
    c,
    isGiven,
    val,
    cellNotes,
    isSelected,
    isPeer,
    isSameVal,
    isError,
  };
}

function getCellBgClass(cell) {
  if (cell.isError) {
    return cell.isSelected
      ? 'bg-error-container z-10'
      : 'bg-error-container';
  }
  if (cell.isSelected) {
    return 'bg-light-primary-container/70 z-10';
  }
  if (cell.isSameVal) {
    return 'bg-accent-container';
  }
  if (cell.isPeer) {
    return 'bg-peer-cell';
  }
  return 'bg-light-surface-container-lowest';
}
</script>

<template>
  <section
    aria-label="数独棋盘"
    class="bg-light-surface-container p-xs rounded-md border border-border-default shadow-card"
  >
    <div id="sudoku-board" class="grid grid-cols-3 gap-xs" role="grid" aria-label="9乘9数独网格">
      <div
        v-for="br in 3"
        :key="`br-${br}`"
        class="contents"
      >
        <div
          v-for="bc in 3"
          :key="`block-${br - 1}-${bc - 1}`"
          class="grid grid-cols-3 bg-light-surface-container-lowest rounded overflow-hidden border border-border-block"
        >
          <template v-for="dr in 3" :key="`dr-${dr}`">
            <template v-for="dc in 3" :key="`dc-${dc}`">
              <button
                v-for="cell in [getCellState(br - 1, bc - 1, dr - 1, dc - 1)]"
                :key="`cell-${cell.r}-${cell.c}`"
                type="button"
                role="gridcell"
                :data-row="cell.r"
                :data-col="cell.c"
                :aria-selected="cell.isSelected"
                :aria-label="`第${cell.r + 1}行第${cell.c + 1}列${cell.val ? '，数字' + cell.val : '，空格'}`"
                class="aspect-square w-full flex items-center justify-center relative select-none transition-colors duration-tap-feedback focus-visible:outline-none"
                :class="[
                  getCellBgClass(cell),
                  dc - 1 < 2 ? 'border-r border-border-cell' : '',
                  dr - 1 < 2 ? 'border-b border-border-cell' : '',
                ]"
                @click="emit('select-cell', { r: cell.r, c: cell.c })"
              >
                <!-- Rounded inset border overlay so cell background fills square corners without white gaps -->
                <span
                  v-if="cell.isSelected"
                  class="pointer-events-none absolute inset-0 cell-selected-ring rounded-cell ring-2 ring-inset"
                  :class="cell.isError ? 'ring-error' : 'ring-light-primary'"
                  aria-hidden="true"
                />

                <!-- Confirmed digit -->
                <span
                  v-if="cell.val !== 0"
                  class="font-headline cell-confirmed-digit font-bold leading-none tabular-nums relative z-10"
                  :class="
                    cell.isError
                      ? 'text-on-error-container'
                      : cell.isGiven
                        ? 'text-light-on-surface'
                        : 'text-user-digit'
                  "
                >
                  {{ cell.val }}
                </span>

                <!-- 3x3 candidate notes -->
                <div
                  v-else-if="cell.cellNotes.length > 0"
                  class="cell-note-grid grid grid-cols-3 grid-rows-3 w-full h-full p-[2px] place-items-center relative z-10"
                >
                  <span
                    v-for="n in 9"
                    :key="n"
                    class="font-mono cell-note-digit font-normal leading-none w-3.5 h-3.5 flex items-center justify-center rounded-full"
                    :class="
                      cell.cellNotes.includes(n)
                        ? activeHighlightDigit === n
                          ? 'bg-light-primary text-light-on-primary scale-[0.85]'
                          : 'text-light-on-surface-variant'
                        : 'text-transparent'
                    "
                  >
                    {{ cell.cellNotes.includes(n) ? n : '' }}
                  </span>
                </div>
              </button>
            </template>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>
