<template>
  <v-dialog v-model="props.modelValue" max-width="500px" persistent>
    <v-card class="pa-4">
      <v-card-title>
        {{ isEditMode ? "Edit Absence" : "New Absence" }}
      </v-card-title>
      <v-card-subtitle v-if="employeeInfo">
        Employee: {{ employeeInfo.fullName }} <br />
        Personnel Number: {{ employeeInfo.personnelNumber }}
      </v-card-subtitle>

      <v-card-text>
        <v-text-field
          v-model="absence.startDate"
          label="Start Date"
          type="date"
          variant="underlined"
          color="primary"
          density="comfortable"
        />
        <v-text-field
          v-model="absence.endDate"
          label="End Date"
          type="date"
          variant="underlined"
          color="primary"
          density="comfortable"
        />
      </v-card-text>

      <v-card-actions class="pa-4">
        <v-btn text @click="emit('update:modelValue', false)" variant="outlined"
          >Cancel</v-btn
        >
        <v-btn color="primary" @click="saveAbsence" variant="flat">
          {{ isEditMode ? "Save changes" : "Create" }}
        </v-btn>
        <v-btn
          v-if="isEditMode"
          color="error"
          @click="deleteAbsence"
          variant="flat"
        >
          Delete
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
<script lang="ts" setup>
// ===================== IMPORTS =====================
import type { Absence } from "~/types/absence";
import { useAbsenceStore } from "~/stores/absence";

// ===================== PROPS & EMITS =====================
const props = defineProps<{
  modelValue: boolean;
  employeeId: string;
  selectedDate: Date | null;
  absenceToEdit?: Absence | null;
}>();
const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "save", absence: Absence): void;
  (e: "delete", id: string): void;
}>();

// ===================== STORE =====================
const store = useAbsenceStore();

// ===================== COMPUTEDS =====================
const employeeInfo = computed(() => {
  const emp = store.getEmployeeById(props.employeeId);
  if (!emp) return null;
  return {
    fullName: `${emp.firstName} ${emp.lastName}`,
    personnelNumber: emp.personnelNumber,
  };
});
const isEditMode = computed(() => !!props.absenceToEdit);

// ===================== FORM STATE =====================
const absence = ref<Absence>({
  id: props.absenceToEdit?.id ?? crypto.randomUUID(),
  employeeId: props.employeeId,
  startDate:
    props.absenceToEdit?.startDate ??
    props.selectedDate?.toISOString().split("T")[0] ??
    "",
  endDate:
    props.absenceToEdit?.endDate ??
    props.selectedDate?.toISOString().split("T")[0] ??
    "",
});

// Sync form for edit/create
watch(
  () => ({
    absenceToEdit: props.absenceToEdit,
    employeeId: props.employeeId,
    selectedDate: props.selectedDate,
  }),
  ({ absenceToEdit, employeeId, selectedDate }) => {
    if (absenceToEdit) {
      absence.value = {
        id: absenceToEdit.id,
        employeeId: absenceToEdit.employeeId,
        startDate: absenceToEdit.startDate,
        endDate: absenceToEdit.endDate,
      };
    } else {
      absence.value = {
        id: crypto.randomUUID(),
        employeeId: typeof employeeId === "string" ? employeeId : "",
        startDate:
          selectedDate instanceof Date
            ? selectedDate.toISOString().split("T")[0]
            : "",
        endDate:
          selectedDate instanceof Date
            ? selectedDate.toISOString().split("T")[0]
            : "",
      };
    }
  },
  { immediate: true }
);

// ===================== METHODS =====================
function saveAbsence() {
  emit("save", absence.value);
  emit("update:modelValue", false);
}

function deleteAbsence() {
  if (props.absenceToEdit) {
    emit("delete", props.absenceToEdit.id);
    emit("update:modelValue", false);
  }
}
</script>
