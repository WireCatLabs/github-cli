import type { AccountKey, MessageStore } from "@wirecat/cli-core"
import { describe, expect, it, vi } from "vitest"
import { githubWriter } from "./writer.js"

const REPO = { id: 501, name: "octo-org/app", owner: "octo-org" }

describe("githubWriter", () => {
  it("answers a comment GitHub made, and warns, when the copy cannot keep its author", async () => {
    const send = vi.fn(async () => ({
      id: 77,
      body: "Synthetic reply",
      created_at: "2026-12-09T10:00:00Z",
      updated_at: "2026-12-09T10:00:00Z",
      html_url: "https://github.com/octo-org/app/issues/1#issuecomment-77",
      issue_url: "https://api.github.com/repos/octo-org/app/issues/1",
      user: { id: 9010, login: "octo-writer" },
    }))
    const store = {
      tracker: {
        save: async () => {
          throw new Error("disk full")
        },
      },
    } as unknown as MessageStore
    const warn = vi.fn()
    const writer = githubWriter({
      repos: [REPO],
      store,
      account: { provider: "github", account: "synthetic" } as unknown as AccountKey,
      send,
      read: vi.fn(),
      warn,
    })

    const comment = await writer.comment?.("501#1", "Synthetic reply", { operationId: "op-1" })

    expect(comment).toMatchObject({ externalId: "77", author: "9010" })
    expect(send).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("octo-writer was not kept in the copy (disk full)"))
  })
})
