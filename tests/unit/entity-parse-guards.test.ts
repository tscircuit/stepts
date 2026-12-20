import { describe, expect, test } from "bun:test"
import {
  Axis2Placement3D,
  BSplineCurveWithKnots,
  CartesianPoint,
  Direction,
  EdgeLoop,
  FaceBound,
  parseRepository,
} from "../../lib"

describe("entity parse guards", () => {
  test("Axis2Placement3D accepts $ name, whitespace-padded $, and omitted optional refs", () => {
    const repo = parseRepository(`ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('a'),'2;1');
FILE_NAME('a','2026-01-01',('a'),('a'),'g','','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));
ENDSEC;
DATA;
#1 = CARTESIAN_POINT('',(0.,0.,0.));
#2 = AXIS2_PLACEMENT_3D($, #1, $ , $ );
#3 = AXIS2_PLACEMENT_3D('short', #1);
ENDSEC;
END-ISO-10303-21;`)

    const entries = repo.entries()
    const p2 = entries.find(([id]) => id === 2)?.[1] as Axis2Placement3D
    const p3 = entries.find(([id]) => id === 3)?.[1] as Axis2Placement3D

    expect(p2).toBeInstanceOf(Axis2Placement3D)
    expect(p2.name).toBe("")
    expect(p2.axis).toBeUndefined()
    expect(p2.refDirection).toBeUndefined()
    expect(p3).toBeInstanceOf(Axis2Placement3D)
    expect(p3.axis).toBeUndefined()
    expect(p3.refDirection).toBeUndefined()
  })

  test("CartesianPoint and Direction accept whitespace around coordinate tuples and reject invalid arity", () => {
    const repo = parseRepository(`ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('a'),'2;1');
FILE_NAME('a','2026-01-01',('a'),('a'),'g','','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));
ENDSEC;
DATA;
#1 = CARTESIAN_POINT($, (1., 2., 3.) );
#2 = DIRECTION($, (0., 1., 0.) );
ENDSEC;
END-ISO-10303-21;`)

    const entries = repo.entries()
    const pt = entries.find(([id]) => id === 1)?.[1] as CartesianPoint
    const dir = entries.find(([id]) => id === 2)?.[1] as Direction
    expect(pt).toBeInstanceOf(CartesianPoint)
    expect([pt.x, pt.y, pt.z]).toEqual([1, 2, 3])
    expect(dir).toBeInstanceOf(Direction)
    expect([dir.dx, dir.dy, dir.dz]).toEqual([0, 1, 0])

    expect(() =>
      parseRepository(`ISO-10303-21;
DATA;
#1 = CARTESIAN_POINT('',(1.));
ENDSEC;
END-ISO-10303-21;`),
    ).toThrow()

    expect(() =>
      parseRepository(`ISO-10303-21;
DATA;
#1 = DIRECTION('',(1.,2.,3.,4.));
ENDSEC;
END-ISO-10303-21;`),
    ).toThrow()
  })

  test("BSplineCurveWithKnots parses whitespace-padded lists and lowercase logicals", () => {
    const repo = parseRepository(`ISO-10303-21;
DATA;
#1 = CARTESIAN_POINT('',(0.,0.,0.));
#2 = CARTESIAN_POINT('',(1.,0.,0.));
#3 = B_SPLINE_CURVE_WITH_KNOTS('', 1, ( #1 , #2 ) , .UNSPECIFIED., .t., .u., ( 2 , 2 ) , ( 0. , 1. ) , .UNSPECIFIED.);
ENDSEC;
END-ISO-10303-21;`)

    const curve = repo
      .entries()
      .find(([id]) => id === 3)?.[1] as BSplineCurveWithKnots
    expect(curve).toBeInstanceOf(BSplineCurveWithKnots)
    expect(curve.controlPointsList).toHaveLength(2)
    expect(curve.closedCurve).toBe(true)
    expect(curve.selfIntersect).toBeNull()
    expect(curve.knotMultiplicities).toEqual([2, 2])
    expect(curve.knots).toEqual([0, 1])
  })

  test("FaceBound accepts lowercase booleans and rejects invalid boolean tokens", () => {
    const repo = parseRepository(`ISO-10303-21;
DATA;
#1 = EDGE_LOOP('', ( ) );
#2 = FACE_BOUND('', #1, .t.);
ENDSEC;
END-ISO-10303-21;`)

    const loop = repo.entries().find(([id]) => id === 1)?.[1] as EdgeLoop
    const fb = repo.entries().find(([id]) => id === 2)?.[1] as FaceBound
    expect(loop).toBeInstanceOf(EdgeLoop)
    expect(loop.edges).toEqual([])
    expect(fb).toBeInstanceOf(FaceBound)
    expect(fb.sameSense).toBe(true)

    expect(() =>
      parseRepository(`ISO-10303-21;
DATA;
#1 = EDGE_LOOP('',());
#2 = FACE_BOUND('', #1, .U.);
ENDSEC;
END-ISO-10303-21;`),
    ).toThrow()
  })
})
