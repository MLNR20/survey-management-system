import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip, type ChartOptions } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { formatPercentage } from './analytics.ts'

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip)
Chart.defaults.font.family = "'Poppins', system-ui, 'Segoe UI', Roboto, sans-serif"

const BAR_COLOR = '#4f46e5' // indigo-600, the app's accent
const TEXT_COLOR = '#64748b' // slate-500
const GRID_COLOR = '#f1f5f9' // slate-100

export interface CountBar {
  label: string
  count: number
  /** Share shown in the tooltip, 0 to 100. */
  percentage?: number
}

export interface CountBarChartProps {
  bars: CountBar[]
  /** What the chart shows, for screen readers. */
  title: string
  /** Lays the bars out sideways, which leaves room for long labels. */
  horizontal?: boolean
}

/** Long labels are cut short on the axis; the tooltip shows them whole. */
const shorten = (label: string) => (label.length > 18 ? `${label.slice(0, 17)}…` : label)

/** One series of counts. A single colour, so it needs no legend. */
export function CountBarChart({ bars, title, horizontal = false }: CountBarChartProps) {
  const valueAxis = {
    beginAtZero: true,
    ticks: { precision: 0, color: TEXT_COLOR },
    grid: { color: GRID_COLOR },
    border: { display: false },
  }
  const labelAxis = {
    ticks: {
      color: TEXT_COLOR,
      autoSkip: false,
      callback: (_value: string | number, index: number) => shorten(bars[index]?.label ?? ''),
    },
    grid: { display: false },
  }

  const options: ChartOptions<'bar'> = {
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    scales: horizontal ? { x: valueAxis, y: labelAxis } : { x: labelAxis, y: valueAxis },
    plugins: {
      tooltip: {
        displayColors: false,
        callbacks: {
          label: ({ dataIndex }) => {
            const { count, percentage } = bars[dataIndex]
            return percentage === undefined ? String(count) : `${count} (${formatPercentage(percentage)})`
          },
        },
      },
    },
    // Hovering anywhere along a category counts, not only on the bar itself.
    interaction: { mode: 'index', intersect: false, axis: horizontal ? 'y' : 'x' },
  }

  return (
    <div className="relative h-48">
      <Bar
        role="img"
        aria-label={`${title}: ${bars.map((bar) => `${bar.label} ${bar.count}`).join(', ')}`}
        options={options}
        data={{
          labels: bars.map((bar) => bar.label),
          datasets: [
            {
              data: bars.map((bar) => bar.count),
              backgroundColor: BAR_COLOR,
              borderRadius: 4,
              maxBarThickness: 24,
            },
          ],
        }}
      />
    </div>
  )
}
