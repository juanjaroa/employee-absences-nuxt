<template>
  <td
    :class="[
      'cell',
      state,
      'pa-0 border-s',
      !isWeekend ? 'text-center' : '',
      hoverClass
    ]"
    @mouseenter="onHover(true)"
    @mouseleave="onHover(false)"
  >
    <slot />
    <template v-if="(isHovering || active) && !isWeekend">
      <v-btn
        v-if="state === 'present'"
        density="comfortable"
        icon="mdi-plus"
        size="small"
        variant="outlined"
        color="rgba(255, 255, 255, 0.75)"
        @click.stop="handleBtnClick"
      ></v-btn>
      <v-btn
        v-else-if="state === 'absent'"
        density="comfortable"
        icon="mdi-pencil"
        size="small"
        variant="outlined"
        color="rgba(255, 255, 255, 0.75)"
        @click.stop="handleBtnClick"
      ></v-btn>
    </template>
  </td>
</template>

<script setup lang="ts">

const props = defineProps<{
  employeeId: string;
  date: string;
  state: 'absent' | 'present' | 'weekend';
  isWeekend: boolean;
  active?: boolean;
}>();

const emit = defineEmits<{
  (e: 'cell-click', employeeId: string, date: string): void;
}>();

const isHovering = ref(false);


const hoverClass = computed(() => {
  if ((isHovering.value || props.active) && !props.isWeekend) {
    if (props.state === 'present') return 'hover-add';
    if (props.state === 'absent') return 'hover-edit';
  }
  return '';
});


function handleBtnClick() {
  emit('cell-click', props.employeeId, props.date);
}


function onHover(val: boolean) {
  isHovering.value = val;
}
</script>

<style scoped>
/* Botón flotante en la celda, solo visible en hover */

.cell.present {
  background: #d5f0ca;
}
.cell.absent {
  background: #ebb7b7;
}
.cell.weekend {
  background: #e2e2e2;
}
.hover-add {
  background: #b0d5a2 !important;
  box-shadow: 0 0 3px 2px #8dcb72 inset;
}
.hover-edit {
  background: #e58888 !important;
  box-shadow: 0 0 3px 2px #c55e5e inset;
}
</style>
