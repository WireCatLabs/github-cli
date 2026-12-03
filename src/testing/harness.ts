import { rmSync } from "node:fs"
import { Readable } from "node:stream"
import { type KeyringStore, memoryKeyring, type SleepLike } from "@wirecat/cli-base"
import { pacePathFor, type RunOptions } from "@wirecat/cli-core"
import type { ServiceEnvironment } from "../context.js"
import { IDENTITY } from "../identity.js"
import { run } from "../program.js"
import { FAKE_TOKEN } from "./fake-github.js"

/**
 * A keyring where profile `personal` is already signed in to the fake service for owner `octo-org`, in the entry
 * `session start --owner` writes; never the real one (WC-TEST-2).
 */
export const signedIn = (): KeyringStore =>
  memoryKeyring({
    "github-cli:token:personal": `wirecat-secrets:v1:${JSON.stringify({ token: FAKE_TOKEN, secrets: { owner: "octo-org" } })}`,
  })

export interface Ran {
  code: number
  out: string
  err: string
  /** stdout parsed, or the error object from stderr. */
  json: () => Record<string, unknown>
}

/** A test that hands no fake says the command reads only this computer: any request fails it. */
const NO_SERVICE = {
  fetch: async (): Promise<Response> => {
    throw new Error("this command must not call GitHub")
  },
}

/** The CLI through its own `run()`, as a person or an agent types it, against the fake service (WC-TEST-6). */
export const runCli = async (
  argv: string[],
  {
    service = NO_SERVICE,
    keyring = signedIn(),
    stdin,
    env,
    answer,
    sleep,
  }: {
    service?: { fetch: (input: string | URL | Request, init?: RequestInit) => Promise<Response> }
    keyring?: KeyringStore
    stdin?: string
    env?: NodeJS.ProcessEnv
    /** The owner's answer to a question; cli-core never asks under --json, so a test of `ask` leaves it out. */
    answer?: (question: string) => string | null
    /** The waits between retries, in place of real ones. */
    sleep?: SleepLike
  } = {},
): Promise<Ran> => {
  const out: string[] = []
  const err: string[] = []
  const pace = pacePathFor(IDENTITY, argv[0] ?? "", { ...process.env, ...env })
  const options: RunOptions & ServiceEnvironment = {
    streams: { data: (text) => out.push(text), diagnostic: (text) => err.push(text) },
    tty: false,
    keyring,
    // A sync sends more than the pace's burst, and the rest would wait for real.
    fetch: (input, init) => {
      rmSync(pace, { force: true })
      return service.fetch(input, init)
    },
    ...(env ? { env: { ...process.env, ...env } } : {}),
    ...(answer ? { answer } : {}),
    ...(sleep ? { sleep } : {}),
    ...(stdin === undefined ? {} : { stdin: Object.assign(Readable.from([stdin]), { isTTY: false }) }),
  }
  const code = await run(argv, options)
  const text = { out: out.join(""), err: err.join("") }
  return { code, ...text, json: () => JSON.parse(text.out.trim() || text.err.trim()) as Record<string, unknown> }
}
