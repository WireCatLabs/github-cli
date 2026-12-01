import { apiCommandPath } from "@wirecat/cli-base/codegen"
import { describeProgram, flatten } from "@wirecat/cli-base/commands"
import { API } from "../config.js"
import { createProgram } from "../program.js"

const mounted = new Set(flatten(describeProgram(createProgram())).map((command) => command.path.join(" ")))

/** The operations the api group mounts: `limits` in src/config.ts leaves the rest without a command. */
export const offeredOperations = API.manifest.operations.filter((operation) =>
  mounted.has(["api", ...apiCommandPath(operation)].join(" ")),
)
