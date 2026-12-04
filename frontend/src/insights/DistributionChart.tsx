import { Box, Group, Stack, Text, Tooltip } from '@mantine/core'
import { formatMoney } from '../lib/format'
import type { Distribution } from './api'

const CHART_HEIGHT = 180

function compactMoney(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, notation: 'compact' }).format(amount)
}

// A histogram of salaries in ten equal-width bands. Plain elements rather
// than a chart library: one series needs no legend or axes engine, and each
// band carries a readable label for screen readers and tests.
export function DistributionChart({ distribution }: { distribution: Distribution }) {
  const { currency_code: currency, bands } = distribution
  const tallest = Math.max(1, ...bands.map((band) => band.headcount))

  if (bands.length === 0) return <Text c="dimmed">No employees to show.</Text>

  return (
    <Stack gap={4}>
      <Group
        component="ul"
        aria-label={`Salary distribution (${currency})`}
        gap={2}
        align="end"
        wrap="nowrap"
        h={CHART_HEIGHT}
        m={0}
        p={0}
        style={{ listStyle: 'none', borderBottom: '1px solid var(--mantine-color-default-border)' }}
      >
        {bands.map((band) => {
          const label = `${formatMoney(band.min, currency)} – ${formatMoney(band.max, currency)}: ${band.headcount.toLocaleString('en-US')} employees`
          return (
            <Tooltip key={band.min} label={label} withArrow>
              <Box component="li" aria-label={label} h="100%" style={{ flex: 1, display: 'flex', alignItems: 'end' }}>
                <Box
                  w="100%"
                  h={`${(band.headcount / tallest) * 100}%`}
                  bg="var(--mantine-primary-color-filled)"
                  style={{ borderRadius: '4px 4px 0 0', minHeight: band.headcount > 0 ? 2 : 0 }}
                />
              </Box>
            </Tooltip>
          )
        })}
      </Group>
      <Group gap={2} wrap="nowrap" aria-hidden>
        {bands.map((band) => (
          <Text key={band.min} size="xs" c="dimmed" ta="center" style={{ flex: 1 }}>
            {compactMoney(band.min, currency)}
          </Text>
        ))}
      </Group>
    </Stack>
  )
}
