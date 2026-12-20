import { readFileSync } from "node:fs"
import { expect, test } from "bun:test"
import { toMatchStepSnapshot } from "../fixtures/step-snapshot"

const fixtureUrl = new URL("../fixtures/simple-box.step", import.meta.url)

// An expect() nested inside a matcher does not resolve to the inner matcher's
// result: Bun 1.5 resolves it to undefined, and Bun 1.3 to the expect object,
// whose pass() method happened to be truthy. toMatchStepSnapshot must return
// the PNG matcher's own result, or every STEP snapshot test fails with
// "'undefined' was returned" on Bun 1.5.
test("toMatchStepSnapshot returns the PNG snapshot result", async () => {
  const result = await toMatchStepSnapshot.call(
    undefined,
    readFileSync(fixtureUrl),
    import.meta.path,
    "simple-box",
  )
  expect(result.pass).toBe(true)
  expect(typeof result.message).toBe("function")
}, 20000)
