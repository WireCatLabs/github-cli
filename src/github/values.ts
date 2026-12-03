export const time = (value: unknown): number | null => {
  const at = typeof value === "string" ? Date.parse(value) : Number.NaN
  return Number.isNaN(at) ? null : at
}

/** The first `most` UTF-16 units of `value`, one fewer where the cut would split a surrogate pair. */
export const cutAt = (value: string, most: number): string => {
  const end = Math.max(0, most)
  const code = value.charCodeAt(end - 1)
  return value.slice(0, code >= 0xd800 && code <= 0xdbff ? end - 1 : end)
}

export const text = (value: unknown): string | null => (typeof value === "string" && value ? value : null)
