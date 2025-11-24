import { makeAutoObservable, runInAction } from "mobx"
import { AppError } from "@/core/error/app-error"
import { logger } from "@/core/utils/logger"
import type { AppointmentApi } from "@/domain/patients/appointments/models/appointszod"
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service"
import { DataState } from "@/ui/utils/data-state"

export class AppointmentStore {
  appointments: AppointmentApi[] = []
  filteredAppointments: AppointmentApi[] = []

  // Filters
  searchText = ""
  statusFilter: string[] = []
  paymentFilter: string[] = []
  fromDate: Date | null = null
  toDate: Date | null = null

  currentPage = 1
  entriesPerPage = 5
  appointmentsState = DataState.init()

  constructor() {
    makeAutoObservable(this)
  }

  async loadAppointments(patientId: string) {
    runInAction(() => {
      this.appointmentsState = DataState.loading()
    })

    try {
      const res = await getAppointmentById(patientId)

      runInAction(() => {
        if (res.isData()) {
          const payload = res.getData()
          const arr = Array.isArray(payload) ? payload : [payload]
          this.appointments = arr
          this.filteredAppointments = arr
          this.currentPage = 1
          this.appointmentsState = DataState.data(arr)
        } else {
          // service returned a domain-level error object; propagate into state
          const appErr = res.getError()
          this.appointmentsState = DataState.error(appErr)
        }
      })
    } catch (error) {
      const appError = AppError.fromAny(error)

      runInAction(() => {
        this.appointmentsState = DataState.error(appError)
      })
    }
  }

  applyFilters() {
    const filtered = this.appointments.filter((a) => {
      const apptDate = new Date(a.slotInfo.startsAt)

      const searchMatch =
        !this.searchText ||
        a.doctorInfo.firstName
          .toLowerCase()
          .includes(this.searchText.toLowerCase()) ||
        a.doctorInfo.speciality
          .toLowerCase()
          .includes(this.searchText.toLowerCase())

      const statusMatch =
        this.statusFilter.length === 0 ||
        this.statusFilter.includes(a.status)

      const paymentMatch =
        this.paymentFilter.length === 0 ||
        this.paymentFilter.includes(a.paymentInfo.status)

      let dateMatch = true
      if (this.fromDate) dateMatch = dateMatch && apptDate >= this.fromDate
      if (this.toDate) {
        const end = new Date(this.toDate)
        end.setHours(23, 59, 59, 999)
        dateMatch = dateMatch && apptDate <= end
      }

      return searchMatch && statusMatch && paymentMatch && dateMatch
    })

    runInAction(() => {
      this.filteredAppointments = filtered
      this.currentPage = 1
    })
  }

  clearFilters() {
    runInAction(() => {
      this.searchText = ""
      this.statusFilter = []
      this.paymentFilter = []
      this.fromDate = null
      this.toDate = null
    })

    this.applyFilters()
  }

  setFromDate(date: Date | null) {
    this.fromDate = date
  }

  setToDate(date: Date | null) {
    this.toDate = date
  }

  get currentAppointments() {
    const start = (this.currentPage - 1) * this.entriesPerPage
    const end = this.currentPage * this.entriesPerPage
    return this.filteredAppointments.slice(start, end)
  }
}
