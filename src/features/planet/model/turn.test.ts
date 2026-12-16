import { describe, expect, it } from "vitest";
import { createTurn } from "./turn";

const at = (clientX: number, clientY: number, timeStamp: number) => ({
  clientX,
  clientY,
  timeStamp,
});

describe("createTurn", () => {
  it("turns half way round for a drag across the box", () => {
    const turn = createTurn();
    turn.grab(at(0, 0, 0));
    turn.drag(at(400, 0, 100), 400);
    expect(turn.step(0.016).yaw).toBeCloseTo(Math.PI);
  });

  it("ignores movement without a grab and never tips over", () => {
    const turn = createTurn();
    turn.drag(at(400, 400, 100), 400);
    expect(turn.step(0.016)).toEqual({ yaw: 0, pitch: 0 });
    turn.grab(at(0, 0, 200));
    turn.drag(at(0, 4000, 300), 400);
    expect(turn.step(0.016).pitch).toBe(0.7);
  });

  it("coasts to a stop after a flick", () => {
    const turn = createTurn();
    turn.grab(at(0, 0, 0));
    turn.drag(at(40, 0, 50), 400);
    turn.release(at(40, 0, 55));
    const start = turn.step(0).yaw;
    for (let frame = 0; frame < 600; frame += 1) turn.step(1 / 60);
    const end = turn.step(0).yaw;
    expect(end).toBeGreaterThan(start + 0.5);
    expect(turn.step(1).yaw).toBeCloseTo(end);
  });

  it("stays put when it is held still before letting go", () => {
    const turn = createTurn();
    turn.grab(at(0, 0, 0));
    turn.drag(at(40, 0, 50), 400);
    const { yaw } = turn.step(0);
    turn.release(at(40, 0, 400));
    expect(turn.step(1).yaw).toBe(yaw);
  });
});
