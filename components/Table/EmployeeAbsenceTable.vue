<!-- components/Table/EmployeeAbsenceTable.vue -->
<template>
  <v-container class="d-block" fluid>
    <v-card width="95vw" class="mt-2 px-3 py-4" rounded="lg" elevation="4">
      <v-row>
        <v-col cols="12" md="6" sm="6">
          <v-card-title class="text-h5"
            >Employee Absence {{ mdAndUp ? "Table" : "" }}</v-card-title
          >
          <v-card-subtitle>{{
            mdAndUp
              ? "Select a year or filter employees"
              : "Click on a card to view employee absences"
          }}</v-card-subtitle>
        </v-col>
        <v-col cols="12" md="6" sm="6" class="d-flex align-end">
          <v-row class="px-4">
            <v-col cols="12" md="7" class="pb-0 d-flex align-end">
              <v-text-field
                v-model="search"
                label="Filter employees"
                class=""
                clearable
                color="primary"
                density="comfortable"
                prepend-inner-icon="mdi-magnify"
                variant="underlined"
                placeholder="john | Doe | E000"
              />
            </v-col>
            <v-col cols="5" class="pb-0 d-flex align-end" v-if="mdAndUp">
              <v-autocomplete
                v-model="inputYear"
                :items="yearOptions"
                label="Select Year"
                variant="underlined"
                color="primary"
                density="comfortable"
                @update:modelValue="onYearChange"
                @keyup.enter="onYearChange"
              ></v-autocomplete>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
      <v-card-text>
        <ClientOnly v-if="mdAndUp">
          <v-infinite-scroll
            direction="horizontal"
            @load="load"
            style="overflow-x: auto; width: 100%"
          >
            <v-data-table-virtual
              :items="rows"
              :headers="headers"
              density="comfortable"
              :height="search ? 'auto' : 500"
              class="border"
              mobile-breakpoint="sm"
              :fixed-header="!search"
              style="min-width: max-content; width: 100%"
              v-model:search="search"
              :filter-keys="['firstName', 'lastName', 'personnelNumber']"
            >
              <template #headers="{ columns, toggleSort, isSorted, sortBy }">
                <tr>
                  <th
                    v-for="column in columns"
                    :key="column.key ?? `col-${column.title}`"
                    :class="column.headerProps?.class"
                    :style="
                      column.fixed
                        ? {
                            position: 'sticky',
                            left:
                              column.key === 'firstName'
                                ? '0'
                                : column.key === 'lastName'
                                ? '120px'
                                : column.key === 'personnelNumber'
                                ? '240px'
                                : '',
                            background: 'white',
                            zIndex: 2,
                          }
                        : {}
                    "
                    @click="column.sortable && toggleSort(column)"
                    style="cursor: pointer"
                  >
                    <span
                      v-if="(column as any).isDate"
                      style="white-space: pre-line"
                      >{{ column.title }}</span
                    >
                    <span v-else>{{ column.title }}</span>
                    <v-icon v-if="column.sortable && isSorted(column)" small>
                      {{
                        sortBy.find((s) => s.key === column.key)?.order ===
                        "desc"
                          ? "mdi-arrow-down"
                          : "mdi-arrow-up"
                      }}
                    </v-icon>
                  </th>
                </tr>
              </template>
              <template #item="{ item }">
                <tr>
                  <td
                    :class="[
                      isStickyCol ? 'sticky-col' : '',
                      'border-s',
                      'text-subtitle-2',
                    ]"
                    :style="isStickyCol ? { left: '0', minWidth: '130px' } : ''"
                  >
                    {{ item.firstName }}
                  </td>
                  <td
                    :class="[
                      isStickyCol ? 'sticky-col' : '',
                      'border-s',
                      'text-subtitle-2',
                    ]"
                    :style="
                      isStickyCol ? { left: '120px', minWidth: '130px' } : ''
                    "
                  >
                    {{ item.lastName }}
                  </td>
                  <td
                    :class="[
                      isStickyCol ? 'sticky-col' : '',
                      'border-s',
                      'text-subtitle-2',
                    ]"
                    :style="
                      isStickyCol ? { left: '240px', minWidth: '140px' } : ''
                    "
                  >
                    {{ item.personnelNumber }}
                  </td>
                  <DateCell
                    v-for="date in dates"
                    :key="date"
                    :employee-id="item.id"
                    :date="date"
                    :state="cellState(item.id, date)"
                    :is-weekend="isWeekend(date)"
                    :active="
                      dialogVisible &&
                      item.id === selectedEmployeeId &&
                      date === selectedDate
                    "
                    @cell-click="onCellClick"
                  />
                </tr>
              </template>
            </v-data-table-virtual>
          </v-infinite-scroll>
        </ClientOnly>
        <v-data-iterator
          v-else
          :items="employees"
          item-value="id"
          :search="search"
          items-per-page="-1"
        >
          <template v-slot:default="{ items, isExpanded, toggleExpand }">
            <v-row>
              <v-col
                v-for="item in items"
                :key="item.raw.id"
                cols="12"
                lg="3"
                md="4"
                sm="6"
              >
                <v-tooltip text="click to expand">
                  <template v-slot:activator="{ props }">
                    <v-card
                      @click="() => toggleExpand(item)"
                      :elevation="isExpanded(item) ? 4 : 1"
                      v-bind="props"
                      close-on-content-click
                    >
                      <v-card-title class="d-flex">
                        <h4>
                          {{ item.raw.firstName }} {{ item.raw.lastName }}
                        </h4>
                      </v-card-title>
                      <v-card-subtitle>
                        Personnel Number: {{ item.raw.personnelNumber }}
                      </v-card-subtitle>
                      <v-card-text>
                        <v-expand-transition>
                          <div v-if="isExpanded(item)">
                            <v-list lines="one" density="compact">
                              <v-list-subheader>Absence List</v-list-subheader>

                              <template
                                v-if="
                                  store.getAbsencesByEmployee(item.raw.id)
                                    .length
                                "
                              >
                                <v-list-item
                                  v-for="absence in store.getAbsencesByEmployee(
                                    item.raw.id
                                  )"
                                  :key="absence.id"
                                  :value="absence.id"
                                  color="primary"
                                  rounded="xl"
                                  :append-icon="
                                    hoveredAbsenceId === absence.id
                                      ? 'mdi-pencil'
                                      : undefined
                                  "
                                  @mouseenter="hoveredAbsenceId = absence.id"
                                  @mouseleave="hoveredAbsenceId = null"
                                  prepend-icon="mdi-calendar"
                                  :subtitle="
                                    absence.startDate + ' to ' + absence.endDate
                                  "
                                  @click.stop="
                                    () => {
                                      selectedEmployeeId = item.raw.id;
                                      absenceBeingEdited = { ...absence };
                                      dialogVisible = true;
                                    }
                                  "
                                >
                                </v-list-item>
                              </template>
                              <template v-else>
                                <v-list-item
                                  title="No absences registered"
                                ></v-list-item>
                              </template>
                            </v-list>
                          </div>
                        </v-expand-transition>
                      </v-card-text>
                      <v-card-actions v-if="isExpanded(item)">
                        <v-btn
                          @click.stop="openCreateAbsence(item.raw.id)"
                          color="primary"
                          variant="flat"
                          block
                          density="comfortable"
                          >Create New Absence</v-btn
                        >
                      </v-card-actions>
                    </v-card>
                  </template>
                </v-tooltip>
              </v-col>
            </v-row>
          </template>
        </v-data-iterator>
      </v-card-text>
    </v-card>
  </v-container>
  <DialogAbsenceDialog
    v-model="dialogVisible"
    :employee-id="selectedEmployeeId"
    :selected-date="selectedDate ? new Date(selectedDate) : null"
    :absence-to-edit="absenceBeingEdited"
    @save="handleSaveAbsence"
    @delete="handleDeleteAbsence"
  />
</template>

<script setup lang="ts">
// ===================== IMPORTS =====================
import { useAbsenceStore } from "~/stores/absence";
import { isWeekend } from "~/utils/dateUtils";
import DateCell from "./DateCell.vue";
import type { Absence } from "@/types/absence";
import { employees } from "~/data/employees";

// ===================== REFS & STATE =====================
const hoveredAbsenceId = ref<string | null>(null);
const search = ref<string>("");
const { smAndUp, mdAndUp } = useDisplay();
const isStickyCol = computed(() => smAndUp.value); // sticky only if breakpoint > sm

// Pagination and date selection
const loadedWeeks = ref<number>(1); // Start with first week
const currentYear = new Date().getFullYear();
const inputYear = ref<number>(currentYear);
const yearOptions = Array.from(
  { length: currentYear - 1900 + 1 },
  (_, i) => currentYear - i
);
const year = computed(() => Math.min(inputYear.value, currentYear));

// Dialog state
const dialogVisible = ref(false);
const selectedEmployeeId = ref<string>("");
const selectedDate = ref<string>(""); // ISO string
const absenceBeingEdited = ref<Absence | null>(null);

// ===================== STORE & COMPUTEDS =====================
const store = useAbsenceStore();
const absencesIndex = computed(() => store.absencesIndex);
const rows = computed(() =>
  store.employees.map((e) => ({
    id: e.id,
    firstName: e.firstName,
    lastName: e.lastName,
    personnelNumber: e.personnelNumber,
  }))
);

// Table headers
const headers = computed(() => [
  {
    title: "First Name",
    align: "start" as const,
    key: "firstName",
    fixed: true,
    width: 120,
    headerProps: { class: "border-s" },
    sortable: true,
  },
  {
    title: "Last Name",
    align: "start" as const,
    key: "lastName",
    fixed: true,
    width: 120,
    headerProps: { class: "border-s" },
    sortable: true,
  },
  {
    title: "Personnel #",
    align: "start" as const,
    key: "personnelNumber",
    fixed: true,
    width: 120,
    headerProps: { class: "border-s border-e" },
    sortable: true,
  },
  ...dates.value.map((date, i) => {
    const [year, month, day] = date.split("-");
    return {
      title: `${year}\n${month}-${day}`,
      align: "center" as const,
      key: date,
      width: 50,
      sortable: false,
      isDate: true,
      headerProps: {
        class:
          i === 0
            ? "text-caption pa-2 date first-date"
            : "border-s text-caption pa-2 date",
      },
    };
  }),
]);

// Dates for columns
const dates = computed(() => {
  const arr: string[] = [];
  const start = new Date(year.value, 0, 1);
  const end = new Date(year.value, 11, 31);
  let d = new Date(start);
  let count = 0;
  while (d <= end && count < loadedWeeks.value * 7) {
    arr.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 1);
    count++;
  }
  return arr;
});

// ===================== METHODS =====================
function onYearChange() {
  if (inputYear.value > currentYear) {
    inputYear.value = currentYear;
  }
  loadedWeeks.value = 1;
}

function getWeeksInYear(year: number): number {
  const d = new Date(year, 11, 31);
  return getWeekNumber(d, year);
}

function getWeekNumber(date: Date, year: number): number {
  const firstDayOfYear = new Date(year, 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  const dayOfWeek = firstDayOfYear.getDay() || 7;
  return Math.ceil((pastDaysOfYear + dayOfWeek) / 7);
}

function load({
  side,
  done,
}: {
  side: any;
  done: (status: "ok" | "empty" | "loading") => void;
}) {
  const nextWeek = loadedWeeks.value + 1;
  const maxWeeks = getWeeksInYear(year.value);
  if (nextWeek > maxWeeks) {
    done("empty");
    return;
  }
  loadedWeeks.value = nextWeek;
  done("ok");
}

function cellState(employeeId: string, isoDate: string) {
  if (isWeekend(isoDate)) return "weekend";
  const abs = absencesIndex.value[employeeId] || [];
  for (const a of abs) {
    if (a.startDate <= isoDate && isoDate <= a.endDate) return "absent";
  }
  return "present";
}

function onCellClick(employeeId: string, isoDate: string) {
  selectedEmployeeId.value = employeeId;
  selectedDate.value = isoDate;
  const absences = absencesIndex.value[employeeId] || [];
  const foundAbsence = absences.find(
    (a) => a.startDate <= isoDate && isoDate <= a.endDate
  );
  absenceBeingEdited.value = foundAbsence ? { ...foundAbsence } : null;
  dialogVisible.value = true;
}

function handleSaveAbsence(absence: Absence) {
  const exists = store.absences.find((a) => a.id === absence.id);
  if (exists) {
    store.updateAbsence(absence);
  } else {
    const newAbsence: Absence = {
      id: absence.id ?? `a_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      employeeId: absence.employeeId,
      startDate: absence.startDate,
      endDate: absence.endDate,
    };
    store.addAbsence(newAbsence);
  }
}

function handleDeleteAbsence(id: string) {
  store.removeAbsence(id);
}

function openCreateAbsence(employeeId: string) {
  selectedEmployeeId.value = employeeId;
  absenceBeingEdited.value = null;
  dialogVisible.value = true;
}
</script>

<style scoped>
.sticky-col {
  position: sticky;
  left: 0;
  background: white;
  width: 100px;
}

:deep(th.date span) {
  line-height: 1.1em !important;
  text-align: center;
}

:deep(.v-infinite-scroll__side) {
  padding: 0 !important;
}
</style>
