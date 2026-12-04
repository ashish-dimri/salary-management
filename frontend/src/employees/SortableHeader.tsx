import { Table, UnstyledButton } from '@mantine/core'
import type { ReactNode } from 'react'

type Props = {
  column: string
  sort: string | undefined
  direction: string | undefined
  onSort: (column: string, direction: 'asc' | 'desc') => void
  align?: 'left' | 'right'
  children: ReactNode
}

// A column header that sorts ascending on first click, then toggles.
export function SortableHeader({ column, sort, direction, onSort, align = 'left', children }: Props) {
  const active = sort === column
  const nextDirection = active && direction === 'asc' ? 'desc' : 'asc'
  const arrow = active ? (direction === 'desc' ? ' ↓' : ' ↑') : ''

  return (
    <Table.Th ta={align} aria-sort={active ? (direction === 'desc' ? 'descending' : 'ascending') : undefined}>
      <UnstyledButton fw={700} fz="sm" onClick={() => onSort(column, nextDirection)}>
        {children}
        {arrow}
      </UnstyledButton>
    </Table.Th>
  )
}
