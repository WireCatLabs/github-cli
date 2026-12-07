import { type FakeDevicePoll, fakeDeviceFlow } from "@wirecat/cli-core/testing"
import { FAKE_TOKEN, fakeGitHub } from "./fake-github.js"

export interface FakeInstallation {
  id: number
  owner: string
  /** Ids of the repositories the installation was given; `all` when left out. */
  repositories?: number[]
  /** An installation whose owner gave the app read only; WireCat App asks for Issues and Pull requests write. */
  readOnly?: boolean
}

const ACCESS = /^(Bearer|token) (synthetic-access-\d+)$/

/**
 * GitHub's device sign-in for WireCat App (cli-core's fake on github.com) in front of the fake GitHub, which then
 * answers the app's user tokens as its own: the app's installations, and the repositories each was given.
 */
export const fakeGitHubApp = (
  options: { installations?: FakeInstallation[]; polls?: FakeDevicePoll[]; accessExpiresIn?: number } = {},
) => {
  const device = fakeDeviceFlow({
    deviceUrl: "https://github.com/login/device/code",
    tokenUrl: "https://github.com/login/oauth/access_token",
    polls: options.polls ?? ["pending", "approved"],
    accessExpiresIn: options.accessExpiresIn ?? 28_800,
    refreshExpiresIn: 15_897_600,
  })
  const github = fakeGitHub()
  const installations = options.installations ?? []
  const used: string[] = []

  const installationAnswer = (one: FakeInstallation) => ({
    id: one.id,
    account: { login: one.owner, type: "Organization" },
    html_url: `https://github.com/organizations/${one.owner}/settings/installations/${one.id}`,
    repository_selection: one.repositories ? "selected" : "all",
    permissions: {
      metadata: "read",
      contents: "read",
      actions: "read",
      issues: one.readOnly ? "read" : "write",
      pull_requests: one.readOnly ? "read" : "write",
    },
  })

  const fetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    if (url.hostname === "github.com") return device.fetch(input, init)
    const access = ACCESS.exec(request.headers.get("authorization") ?? "")?.[2]
    if (!access) return Response.json({ message: "Bad credentials" }, { status: 401 })
    used.push(access)
    if (url.pathname === "/user/installations")
      return Response.json({ total_count: installations.length, installations: installations.map(installationAnswer) })
    const listed = /^\/user\/installations\/(\d+)\/repositories$/.exec(url.pathname)
    if (listed) {
      const one = installations.find((each) => String(each.id) === listed[1])
      const given = one?.repositories ?? []
      const page = Number(url.searchParams.get("page") ?? "1")
      const size = Number(url.searchParams.get("per_page") ?? "30")
      return Response.json({
        total_count: one?.repositories?.length ?? 7,
        repositories: given.slice((page - 1) * size, page * size).map((id) => ({ id })),
      })
    }
    // A user token also reads public repositories the installation was not given, so the rest is the fake GitHub's.
    const headers = new Headers(request.headers)
    headers.set("authorization", `Bearer ${FAKE_TOKEN}`)
    return github.fetch(new Request(request, { headers }))
  }
  return { fetch, device, github, used }
}
