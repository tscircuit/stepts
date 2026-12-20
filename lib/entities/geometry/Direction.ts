import { Entity } from "../../core/Entity"
import type { ParseContext } from "../../core/ParseContext"
import { fmtNum, stepStr } from "../../core/stepFormat"
import { register } from "../../parse/registry"
import { Direction2D } from "./Direction2D"

export class Direction extends Entity {
  readonly type = "DIRECTION"
  constructor(
    public name: string,
    public dx: number,
    public dy: number,
    public dz: number,
  ) {
    super()
  }
  static override parse(a: string[], ctx: ParseContext) {
    const name = !a[0] || a[0].trim() === "$" ? "" : ctx.parseString(a[0])
    const inner = a[1].trim().replace(/^\(|\)$/g, "")
    const comps = inner
      .split(",")
      .map((tok) => tok.trim())
      .filter(Boolean)
      .map((tok) => ctx.parseNumber(tok))
    if (comps.length === 2) return new Direction2D(name, comps[0], comps[1])
    if (comps.length === 3)
      return new Direction(name, comps[0], comps[1], comps[2])
    throw new Error(`DIRECTION expected 2 or 3 components, got ${comps.length}`)
  }
  override toStep(): string {
    return `DIRECTION(${stepStr(this.name)},(${fmtNum(this.dx)},${fmtNum(
      this.dy,
    )},${fmtNum(this.dz)}))`
  }
}

register("DIRECTION", Direction.parse.bind(Direction))
