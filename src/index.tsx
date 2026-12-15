'use client'

import { forwardRef, useEffect, useState } from 'react'
import { ActivityCalendar, type Props as ActivityCalendarProps } from 'react-activity-calendar'
import { gitHubTheme, transformData } from './lib'
import type { Activity, ApiErrorResponse, ApiResponse, Year } from './types'

export type Props = {
  username: string
  errorMessage?: string
  throwOnError?: boolean
  transformData?: (data: Activity[]) => Activity[]
  year?: Year
} & Omit<ActivityCalendarProps, 'data'>

type FetchResult = {
  username: string
  year: Year
} & ({ data: ApiResponse } | { error: Error })

async function fetchGitHubData(
  username: string,
  year: Year,
  signal: AbortSignal,
): Promise<ApiResponse> {
  const apiUrl = 'https://github-contributions-api.jogruber.de/v4/'
  const response = await fetch(
    `${apiUrl}${username}?y=${String(year)}&client=react-github-calendar`,
    { signal },
  )

  const data = (await response.json()) as ApiResponse | ApiErrorResponse

  if (!response.ok) {
    throw new Error(
      `Fetching GitHub contribution data for "${username}" failed: ${(data as ApiErrorResponse).error}`,
    )
  }

  return data as ApiResponse
}

export const GitHubCalendar = forwardRef<HTMLElement, Props>(
  (
    {
      username,
      year = 'last',
      labels,
      transformData: transformFn,
      throwOnError = false,
      errorMessage = `Error – Fetching GitHub contribution data for "${username}" failed.`,
      ...props
    },
    ref,
  ) => {
    const [fetchResult, setFetchResult] = useState<FetchResult | null>(null)

    useEffect(() => {
      const controller = new AbortController()
      fetchGitHubData(username, year, controller.signal)
        .then(data => {
          setFetchResult({ username, year, data })
        })
        .catch((error: unknown) => {
          if (error instanceof Error && error.name !== 'AbortError') {
            setFetchResult({ username, year, error })
          }
        })

      return () => {
        controller.abort()
      }
    }, [username, year])

    const isLoading = fetchResult?.username !== username || fetchResult.year !== year

    if (isLoading) {
      return <ActivityCalendar {...props} data={[]} loading />
    }

    if ('error' in fetchResult) {
      if (throwOnError) {
        // Error boundaries don't catch errors from promises in effects, so rethrow during render
        throw fetchResult.error
      } else {
        return <div>{errorMessage}</div>
      }
    }

    const defaultLabels = {
      totalCount: `{{count}} contributions in ${year === 'last' ? 'the last year' : '{{year}}'}`,
    }

    return (
      <ActivityCalendar
        data={transformData(fetchResult.data.contributions, transformFn)}
        labels={{ ...defaultLabels, ...labels }}
        ref={ref}
        {...props}
        theme={props.theme ?? gitHubTheme}
        maxLevel={4}
      />
    )
  },
)

GitHubCalendar.displayName = 'GitHubCalendar'
