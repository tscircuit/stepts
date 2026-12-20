import { expect, test } from "bun:test"
import { ColourRgb, parseRepository, tokenizeSTEP } from "../../lib"

// COLOUR_RGB's red, green and blue are STEP REALs, so they are written with
// fmtNum like every other real: 1 becomes "1." (not the INTEGER token "1"),
// tiny values get an uppercase E exponent, and non-finite values are rejected.
test("COLOUR_RGB writes its channels as STEP reals", () => {
  const source = `DATA;
#1=COLOUR_RGB('Orange',1.,0.6,0.);
ENDSEC;`
  const repo = parseRepository(source)
  const output = repo.toPartFile({ name: "colour" })
  expect(output).toContain("COLOUR_RGB('Orange',1.,0.6,0.)")
  expect(tokenizeSTEP(output).map((row) => row.args)).toEqual(
    tokenizeSTEP(source).map((row) => row.args),
  )

  expect(new ColourRgb("", 1, 0, 1e-7).toStep()).toBe(
    "COLOUR_RGB('',1.,0.,1.E-7)",
  )
  expect(() => new ColourRgb("", Number.NaN, 0, 0).toStep()).toThrow(
    "STEP real must be finite",
  )
})
