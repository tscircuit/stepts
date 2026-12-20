import { Entity } from "../../core/Entity"
import type { ParseContext } from "../../core/ParseContext"
import { fmtNum, stepStr } from "../../core/stepFormat"
import { register } from "../../parse/registry"
import { CartesianPoint2D } from "./CartesianPoint2D"

export class CartesianPoint extends Entity {
  readonly type = "CARTESIAN_POINT"
  constructor(
    public name: string,
    public x: number,
    public y: number,
    public z: number,
  ) {
    super()
  }
  static override parse(a: string[], ctx: ParseContext) {
    const name = !a[0] || a[0].trim() === "$" ? "" : ctx.parseString(a[0])
    const inner = a[1].trim().replace(/^\(|\)$/g, "")
    const coords = inner
      .split(",")
      .map((tok) => tok.trim())
      .filter(Boolean)
      .map((tok) => ctx.parseNumber(tok))
    if (coords.length === 2)
      return new CartesianPoint2D(name, coords[0], coords[1])
    if (coords.length === 3)
      return new CartesianPoint(name, coords[0], coords[1], coords[2])
    throw new Error(
      `CARTESIAN_POINT expected 2 or 3 coordinates, got ${coords.length}`,
    )
  }
  override toStep(): string {
    return `CARTESIAN_POINT(${stepStr(this.name)},(${fmtNum(this.x)},${fmtNum(
      this.y,
    )},${fmtNum(this.z)}))`
  }
}

register("CARTESIAN_POINT", CartesianPoint.parse.bind(CartesianPoint))
