import { Entity } from "../../core/Entity"
import type { ParseContext } from "../../core/ParseContext"
import type { Ref } from "../../core/Ref"
import { stepStr } from "../../core/stepFormat"
import { register } from "../../parse/registry"
import type { EdgeLoop } from "./EdgeLoop"

export class FaceBound extends Entity {
  readonly type = "FACE_BOUND"
  constructor(
    public name: string,
    public bound: Ref<EdgeLoop>,
    public sameSense: boolean,
  ) {
    super()
  }
  static override parse(a: string[], ctx: ParseContext) {
    const name = !a[0] || a[0].trim() === "$" ? "" : ctx.parseString(a[0])
    const flag = a[2]?.trim().toUpperCase()
    if (flag !== ".T." && flag !== ".F.") {
      throw new Error(`Invalid STEP boolean for FACE_BOUND: ${a[2]}`)
    }
    return new FaceBound(name, ctx.parseRef<EdgeLoop>(a[1]), flag === ".T.")
  }
  override toStep(): string {
    return `FACE_BOUND(${stepStr(this.name)},${this.bound},${
      this.sameSense ? ".T." : ".F."
    })`
  }
}

register("FACE_BOUND", FaceBound.parse.bind(FaceBound))
