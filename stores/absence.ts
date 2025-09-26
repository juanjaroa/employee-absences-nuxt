// stores/absence.ts
import { defineStore } from 'pinia'
import type { Absence, Employee } from '~/types/absence'
import { employees } from '~/data/employees'
import { absences } from '~/data/absences'

export const useAbsenceStore = defineStore('absence', {
  state: () => ({
    employees: <Employee[]>employees,
    absences: <Absence[]>absences,
  }),

  getters: {
    // returns the first employee by id
    getEmployeeById: (state) => {
      return (id: string) => state.employees.find((e) => e.id === id)
    },

    // returns all absences for an employee (array) — supports multiple absences
    getAbsencesByEmployee: (state) => {
      return (employeeId: string) =>
        state.absences.filter((a) => a.employeeId === employeeId)
    },

    // index grouped by employeeId (useful for performance if used many times)
    absencesIndex: (state) => {
      return state.absences.reduce((acc, a) => {
        ;(acc[a.employeeId] ||= []).push(a)
        return acc
      }, {} as Record<string, Absence[]>)
    },
  },

  actions: {
    // Adds an absence; if no id is provided, a simple one is generated
    addAbsence(absence: Partial<Absence>) {
      if (!absence.employeeId || !absence.startDate || !absence.endDate) {
        throw new Error('employeeId, startDate and endDate are required')
      }
      const employee = this.employees.find(e => e.id === absence.employeeId)
      if (!employee) {
        throw new Error('Employee not found: ' + absence.employeeId)
      }
      const newAbsence: Absence = {
        id: absence.id ?? `a_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        employeeId: absence.employeeId,
        startDate: absence.startDate,
        endDate: absence.endDate,
      }
      this.absences.push(newAbsence)
    },

    // Updates an existing absence (replaces by id)
    updateAbsence(updated: Absence) {
      const index = this.absences.findIndex((a) => a.id === updated.id)
      if (index !== -1) {
        this.absences[index] = updated
      } else {
        throw new Error('Absence not found: ' + updated.id)
      }
    },

    // Removes an absence by id
    removeAbsence(id: string) {
      const index = this.absences.findIndex(a => a.id === id)
      if (index !== -1) {
        this.absences.splice(index, 1)
      }
    },
  },
})
