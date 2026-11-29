import { Entity } from "../../core/Entity"
import type { ParseContext } from "../../core/ParseContext"
import type { Ref } from "../../core/Ref"
import { stepStr } from "../../core/stepFormat"
import { register } from "../../parse/registry"
import type { EdgeCurve } from "./EdgeCurve"

export class OrientedEdge extends Entity {
  readonly type = "ORIENTED_EDGE"
  constructor(
    public name: string,
    public edge: Ref<EdgeCurve>,
    public orientation: boolean,
  ) {
    super()
  }
  static override parse(a: string[], ctx: ParseContext) {
    if (a.length !== 3 && a.length !== 5) {
      throw new Error(`ORIENTED_EDGE expects 3 or 5 arguments, got ${a.length}`)
    }
    const name = a[0] === "$" ? "" : ctx.parseString(a[0])
    const isCompactForm = a.length === 3
    const edgeToken = (isCompactForm ? a[1] : a[3]).trim()
    if (!/^#\d+$/.test(edgeToken)) {
      throw new Error(`Invalid ORIENTED_EDGE edge reference: ${edgeToken}`)
    }
    const orientationToken = (isCompactForm ? a[2] : a[4]).trim()
    if (orientationToken !== ".T." && orientationToken !== ".F.") {
      throw new Error(
        `Invalid STEP boolean in ORIENTED_EDGE: ${orientationToken}`,
      )
    }
    const edge = ctx.parseRef<EdgeCurve>(edgeToken)
    return new OrientedEdge(name, edge, orientationToken === ".T.")
  }
  override toStep(): string {
    return `ORIENTED_EDGE(${stepStr(this.name)},*,*,${
      this.edge
    },${this.orientation ? ".T." : ".F."})`
  }
}

register("ORIENTED_EDGE", OrientedEdge.parse.bind(OrientedEdge))
