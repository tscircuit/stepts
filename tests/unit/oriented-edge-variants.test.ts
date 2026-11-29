import { expect, test } from "bun:test"
import { eid, type OrientedEdge, parseRepository } from "../../lib"

test("ORIENTED_EDGE parses compact 3-arg and 5-arg forms and rejects malformed attributes", () => {
  const stepSource = `DATA;
#1 = CARTESIAN_POINT('',(0.,0.,0.));
#2 = VERTEX_POINT('',#1);
#3 = DIRECTION('',(1.,0.,0.));
#4 = VECTOR('',#3,1.);
#5 = LINE('',#1,#4);
#6 = EDGE_CURVE('',#2,#2,#5,.T.);
#7 = ORIENTED_EDGE('',#6,.T.);
#8 = ORIENTED_EDGE($,#6,.F.);
#9 = ORIENTED_EDGE('explicit',#2,#2,#6,.F.);
#10 = ORIENTED_EDGE('derived',*,*,#6,.T.);
ENDSEC;`

  const repo = parseRepository(stepSource)
  const compactTrue = repo.get(eid(7)) as OrientedEdge
  const compactFalse = repo.get(eid(8)) as OrientedEdge
  const explicitFalse = repo.get(eid(9)) as OrientedEdge
  const derivedTrue = repo.get(eid(10)) as OrientedEdge

  expect([
    compactTrue.name,
    Number(compactTrue.edge.id),
    compactTrue.orientation,
  ]).toEqual(["", 6, true])
  expect([
    compactFalse.name,
    Number(compactFalse.edge.id),
    compactFalse.orientation,
  ]).toEqual(["", 6, false])
  expect([
    explicitFalse.name,
    Number(explicitFalse.edge.id),
    explicitFalse.orientation,
  ]).toEqual(["explicit", 6, false])
  expect([
    derivedTrue.name,
    Number(derivedTrue.edge.id),
    derivedTrue.orientation,
  ]).toEqual(["derived", 6, true])

  const partFile = repo.toPartFile({ name: "oriented-edge-variants" })
  expect(partFile).toContain("ORIENTED_EDGE('',*,*,#6,.T.)")
  expect(partFile).toContain("ORIENTED_EDGE('',*,*,#6,.F.)")
  expect(partFile).toContain("ORIENTED_EDGE('explicit',*,*,#6,.F.)")
  const reparsed = parseRepository(partFile)
  expect((reparsed.get(eid(9)) as OrientedEdge).orientation).toBe(false)

  expect(() =>
    parseRepository("DATA; #1=ORIENTED_EDGE('',#6); ENDSEC;"),
  ).toThrow("3 or 5 arguments")
  expect(() =>
    parseRepository("DATA; #1=ORIENTED_EDGE('',*,*,$,.T.); ENDSEC;"),
  ).toThrow("edge reference")
  expect(() =>
    parseRepository("DATA; #1=ORIENTED_EDGE('',*,*,#6,.U.); ENDSEC;"),
  ).toThrow("Invalid STEP boolean")
})
