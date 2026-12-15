import type { ThemeInput } from 'react-activity-calendar'
import type { Activity } from './types'

export const gitHubTheme = {
  light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
} satisfies ThemeInput

export const transformData = (
  data: Activity[],
  transformFn?: (data: Activity[]) => unknown[],
): Activity[] => {
  if (typeof transformFn !== 'function') {
    return data
  }

  const transformedData = transformFn(data)

  if (!Array.isArray(transformedData)) {
    throw new TypeError(`transformData() function must return a list of Activity objects.`)
  }

  for (const d of transformedData) {
    if (!isRecord(d)) {
      throw new Error(`transformData() must return a list of valid Activity objects.`)
    }

    if (typeof d.count !== 'number' || d.count < 0) {
      throw new Error(
        `Required property "count: number" missing or invalid. Got: ${d.count as string}`,
      )
    }

    if (typeof d.date !== 'string' || !/\d{4}-\d{2}-\d{2}/u.test(d.date)) {
      throw new Error(
        `Required property "date: YYYY-MM-DD" missing or invalid. Got: ${d.date as string}`,
      )
    }

    if (typeof d.level !== 'number' || d.level < 0 || d.level > 4) {
      throw new Error(
        `Required property "level: 0 | 1 | 2 | 3 | 4" missing or invalid: Got: ${d.level as string}.`,
      )
    }
  }

  return transformedData as Activity[]
}

const isRecord = (o: unknown): o is Record<string, unknown> =>
  Object.prototype.toString.call(o) === '[object Object]'
