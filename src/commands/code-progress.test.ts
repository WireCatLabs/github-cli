import { expect, it } from "vitest"
import { readingLine, startNote } from "./code-progress.js"

const speed = { secondsEach: 0, perMinute: 60 }

it("says per repository what is held of what GitHub counts, and the time left at the pace", () => {
  expect(
    readingLine(
      [
        {
          name: "octo-org/app",
          pulls: { held: 150, total: 260 },
          commits: { walked: 40, total: 150 },
          queued: 85,
        },
      ],
      speed,
    ),
  ).toBe(
    "code octo-org/app: pull requests 150/260, commits 40/150, 85 reads queued, about 2 min left " +
      "(gthb reads at most 60 requests a minute)",
  )
})

it("never shows more done than the total, and takes the run's own speed when it is slower than the pace", () => {
  const line = readingLine(
    [
      { name: "octo-org/app", pulls: { held: 270, total: 260 }, commits: { walked: 400, total: 150 }, queued: 1 },
      { name: "octo-org/docs", pulls: { held: 3, total: null }, commits: { walked: 0, total: 0 }, queued: 0 },
    ],
    { secondsEach: 6, perMinute: 60 },
  )
  expect(line).toBe(
    "code octo-org/app: pull requests 260/260, commits 150/150, 1 read queued; " +
      "code octo-org/docs: pull requests 3, commits 0/0, 0 reads queued, under a minute left " +
      "(gthb reads at most 60 requests a minute)",
  )
  expect(readingLine([], speed)).toBeUndefined()
})

it("explains a large first copy once, and nothing for a small one or one synced before", () => {
  const plan = { id: "101", name: "octo-org/app", pulls: 260, commits: 150, since: Date.UTC(2026, 10, 6), first: true }
  expect(startNote(plan, "work", 60)).toBe(
    "octo-org/app: the first copy of its code reads about 260 pull requests and about 150 commits since 2026-11-06. " +
      "This takes minutes: gthb sends at most 60 requests a minute, so most of your GitHub limit stays free. " +
      "One request reads 25 pull requests, or one stretch of commit history, or the file list of one commit. " +
      "A line every 10 seconds says what is left; gthb work status shows it too.",
  )
  expect(startNote({ ...plan, pulls: null }, "work", 60)).toContain("reads the pull requests of the last 90 days")
  expect(startNote({ ...plan, pulls: 40, commits: 20 }, "work", 60)).toBeUndefined()
  expect(startNote({ ...plan, first: false }, "work", 60)).toBeUndefined()
})

it("tells the owner's own pace, and no pace when requests_per_minute is 0", () => {
  const plan = { id: "101", name: "octo-org/app", pulls: 260, commits: 150, since: Date.UTC(2026, 10, 6), first: true }
  expect(startNote(plan, "work", 120)).toContain("at most 120 requests a minute")
  expect(startNote(plan, "work", 0)).toContain("requests_per_minute is 0, so gthb sends without a pace")
  const repositories = [
    { name: "octo-org/app", pulls: { held: 0, total: 60 }, commits: { walked: 0, total: 0 }, queued: 0 },
  ]
  expect(readingLine(repositories, { secondsEach: 0, perMinute: 0 })).toBe(
    "code octo-org/app: pull requests 0/60, commits 0/0, 0 reads queued, under a minute left (gthb reads unpaced)",
  )
})
