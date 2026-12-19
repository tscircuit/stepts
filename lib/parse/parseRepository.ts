import type { Entity } from "../core/Entity"
import { eid } from "../core/EntityId"
import type { ParseContext } from "../core/ParseContext"
import { Ref } from "../core/Ref"
import { Repository } from "../core/Repository"
import { Unknown } from "../entities/Unknown"
import { getParser } from "./registry"
import { iterateSTEP } from "./tokenize"

// Build a repo from raw STEP data
export function parseRepository(data: string): Repository {
  const repo = new Repository()
  const ctx: ParseContext = {
    repo,
    parseRef<T extends Entity>(tok: string) {
      if (typeof tok !== "string") {
        throw new Error(`Invalid STEP entity reference: ${String(tok)}`)
      }
      const trimmed = tok.trim()
      if (!/^#[1-9]\d*$/.test(trimmed)) {
        throw new Error(`Invalid STEP entity reference: ${tok}`)
      }
      const n = Number(trimmed.slice(1))
      if (!Number.isSafeInteger(n)) {
        throw new Error(`Invalid STEP entity reference: ${tok}`)
      }
      return new Ref<T>(eid(n))
    },
    parseNumber(tok: string) {
      // handle 1., -3.5, 2.0E-1
      if (typeof tok !== "string") {
        throw new Error(`Invalid STEP number: ${String(tok)}`)
      }
      const trimmed = tok.trim()
      const value = Number(trimmed)
      if (!trimmed || !Number.isFinite(value)) {
        throw new Error(`Invalid STEP number: ${tok}`)
      }
      return value
    },
    parseString(tok: string) {
      if (typeof tok !== "string") {
        throw new Error(`Expected string: ${String(tok)}`)
      }
      const trimmed = tok.trim()
      if (
        trimmed.length < 2 ||
        !trimmed.startsWith("'") ||
        !trimmed.endsWith("'")
      )
        throw new Error(`Expected string: ${tok}`)
      return trimmed.slice(1, -1).replaceAll("''", "'")
    },
  }

  // first pass: instantiate classes with raw args; put into repo
  for (const row of iterateSTEP(data)) {
    const parser = getParser(row.type)
    if (!parser) {
      // store Unknown as a passthrough for round-trip
      repo.set(row.id, new Unknown(row.type, row.args))
      continue
    }
    const entity = parser(row.args, ctx)
    repo.set(row.id, entity)
  }
  return repo
}
