// types/absence.d.ts
export interface Employee {
  id: string
  firstName: string
  lastName: string
  personnelNumber: string
}

export interface Absence {
  id: string
  employeeId: string
  startDate: string
  endDate: string
}
