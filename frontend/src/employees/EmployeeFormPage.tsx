import { Autocomplete, Button, Group, NumberInput, Paper, Select, Stack, TextInput, Title } from '@mantine/core'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { useLookups } from '../api/lookups'
import { useSaveEmployee, type EmployeeInput } from './employeeMutations'

const emptyEmployee: EmployeeInput = {
  full_name: '',
  email: '',
  job_title: '',
  department: '',
  country_code: '',
  salary: '',
  hire_date: '',
}

export function EmployeeFormPage() {
  const navigate = useNavigate()
  const { data: lookups } = useLookups()
  const save = useSaveEmployee()
  const [employee, setEmployee] = useState<EmployeeInput>(emptyEmployee)

  const set = <K extends keyof EmployeeInput>(field: K, value: EmployeeInput[K]) =>
    setEmployee((current) => ({ ...current, [field]: value }))

  const currency = lookups?.countries.find((country) => country.code === employee.country_code)?.currency_code
  const errors = fieldErrors(save.error)
  const errorFor = (field: keyof EmployeeInput) => errors[field]?.join(', ')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate(employee, { onSuccess: () => navigate('/employees') })
  }

  return (
    <Stack maw={560}>
      <Title order={2}>Add employee</Title>
      <Paper withBorder p="lg" radius="md">
        <form onSubmit={handleSubmit}>
          <Stack>
            <TextInput label="Full name" value={employee.full_name} error={errorFor('full_name')} onChange={(e) => set('full_name', e.currentTarget.value)} />
            <TextInput label="Email" type="email" value={employee.email} error={errorFor('email')} onChange={(e) => set('email', e.currentTarget.value)} />
            {/* Suggest existing values so insights group consistently, but allow new ones. */}
            <Autocomplete
              label="Job title"
              data={lookups?.job_titles ?? []}
              value={employee.job_title}
              error={errorFor('job_title')}
              onChange={(value) => set('job_title', value)}
            />
            <Autocomplete
              label="Department"
              data={lookups?.departments ?? []}
              value={employee.department}
              error={errorFor('department')}
              onChange={(value) => set('department', value)}
            />
            <Select
              label="Country"
              data={lookups?.countries.map((country) => ({ value: country.code, label: country.name })) ?? []}
              value={employee.country_code || null}
              error={errorFor('country_code')}
              onChange={(value) => set('country_code', value ?? '')}
              searchable
            />
            <NumberInput
              label={currency ? `Annual salary (${currency})` : 'Annual salary'}
              value={employee.salary}
              error={errorFor('salary')}
              onChange={(value) => set('salary', typeof value === 'number' ? value : '')}
              thousandSeparator=","
              min={0}
              hideControls
            />
            <TextInput label="Hire date" type="date" value={employee.hire_date} error={errorFor('hire_date')} onChange={(e) => set('hire_date', e.currentTarget.value)} />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => navigate('/employees')}>
                Cancel
              </Button>
              <Button type="submit" loading={save.isPending}>
                Save
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </Stack>
  )
}

// The API answers 422 with { errors: { field: [messages] } }.
function fieldErrors(error: Error | null): Partial<Record<keyof EmployeeInput, string[]>> {
  if (error instanceof ApiError && error.status === 422 && typeof error.body === 'object' && error.body && 'errors' in error.body) {
    return error.body.errors as Partial<Record<keyof EmployeeInput, string[]>>
  }
  return {}
}
