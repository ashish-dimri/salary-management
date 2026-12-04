import { Autocomplete, Button, Center, Group, Loader, Modal, NumberInput, Paper, Select, Stack, Text, TextInput, Title } from '@mantine/core'
import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { useLookups } from '../api/lookups'
import type { Employee } from '../api/types'
import { useEmployee } from './api'
import { useDeleteEmployee, useSaveEmployee, type EmployeeInput } from './employeeMutations'

const emptyEmployee: EmployeeInput = {
  full_name: '',
  email: '',
  job_title: '',
  department: '',
  country_code: '',
  salary: '',
  hire_date: '',
}

// Add (/employees/new) and edit (/employees/:id/edit) share one form.
export function EmployeeFormPage() {
  const { id } = useParams()
  const { data: existing, isPending } = useEmployee(id)

  if (id && isPending) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    )
  }

  return <EmployeeForm id={id} existing={existing} />
}

function toInput(employee: Employee): EmployeeInput {
  const { full_name, email, job_title, department, country_code, salary, hire_date } = employee
  return { full_name, email, job_title, department, country_code, salary, hire_date }
}

function EmployeeForm({ id, existing }: { id?: string; existing?: Employee }) {
  const navigate = useNavigate()
  const { data: lookups } = useLookups()
  const save = useSaveEmployee(id)
  const [employee, setEmployee] = useState<EmployeeInput>(existing ? toInput(existing) : emptyEmployee)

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
      <Title order={2}>{existing ? `Edit ${existing.full_name}` : 'Add employee'}</Title>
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
              {id && existing && <DeleteEmployeeButton id={id} name={existing.full_name} />}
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

function DeleteEmployeeButton({ id, name }: { id: string; name: string }) {
  const navigate = useNavigate()
  const remove = useDeleteEmployee(id)
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <Button color="red" variant="subtle" mr="auto" onClick={() => setConfirming(true)}>
        Delete employee
      </Button>
      <Modal opened={confirming} onClose={() => setConfirming(false)} title={`Delete ${name}?`} centered>
        <Stack>
          <Text size="sm">This permanently removes the employee and their salary record.</Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button
              color="red"
              loading={remove.isPending}
              onClick={() => remove.mutate(undefined, { onSuccess: () => navigate('/employees') })}
            >
              Delete
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  )
}
