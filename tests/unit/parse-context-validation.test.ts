import { expect, test } from "bun:test"
import { parseRepository } from "../../lib"

const wrapData = (body: string) =>
  `ISO-10303-21;\nDATA;\n${body}\nENDSEC;\nEND-ISO-10303-21;`

test("rejects non-positive entity ID #0 in DATA section", () => {
  expect(() =>
    parseRepository(wrapData("#0 = CARTESIAN_POINT('',(0.,0.,0.));")),
  ).toThrow("Invalid STEP entity reference")
})

test("rejects malformed entity references in parsed entity arguments", () => {
  for (const badRef of ["$", "", "1", "#0", "#-5", "#1abc"]) {
    expect(() =>
      parseRepository(wrapData(`#1 = VERTEX_POINT('',${badRef});`)),
    ).toThrow("Invalid STEP entity reference")
  }
})

test("rejects empty or non-finite numeric arguments in parsed entities", () => {
  for (const badNum of ["", "$", "abc", "Infinity", "NaN"]) {
    expect(() =>
      parseRepository(wrapData(`#1 = CARTESIAN_POINT('',(${badNum},0.,0.));`)),
    ).toThrow("Invalid STEP number")
  }
})

test("rejects single-quote malformed string token", () => {
  expect(() =>
    parseRepository(wrapData("#1 = CARTESIAN_POINT(',(0.,0.,0.));")),
  ).toThrow()
  // Also ensure parseString rejects a bare single apostrophe if passed directly via custom entity
  expect(() =>
    parseRepository(wrapData("#1 = CIRCLE('unterminated,#2,5.);")),
  ).toThrow()
})

test("accepts valid STEP references, numbers, and strings", () => {
  const repo = parseRepository(
    wrapData(
      [
        "#1 = CARTESIAN_POINT('origin',(0.,-3.5,2.0E-1));",
        "#2 = VERTEX_POINT('v1',#1);",
      ].join("\n"),
    ),
  )
  expect(repo.entries()).toHaveLength(2)
})
