// Shapes returned by the Rails API (see backend serializers).
export type Employee = {
  id: number
  full_name: string
  email: string
  job_title: string
  department: string
  country_code: string
  country_name: string
  currency_code: string
  salary: number
  salary_usd: number
  hire_date: string
}

export type Page<T> = {
  data: T[]
  meta: { page: number; per_page: number; total: number }
}
