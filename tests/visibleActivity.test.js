import test from "node:test";
import assert from "node:assert/strict";
import { observeActivity } from "../src/utils/visibleActivity.js";

function fixture({ observer = true, hidden = false, reduced = false } = {}) {
  const docEvents = new Map(), motionEvents = new Map(), calls = [];
  let callback, disconnected = false;
  const motion = { matches: reduced,
    addEventListener: (name, fn) => motionEvents.set(name, fn),
    removeEventListener: name => motionEvents.delete(name) };
  const doc = { hidden, addEventListener: (name, fn) => docEvents.set(name, fn),
    removeEventListener: name => docEvents.delete(name) };
  const element = { ownerDocument: doc };
  class Observer {
    constructor(fn) { callback = fn; }
    observe(target) { assert.equal(target, element); }
    disconnect() { disconnected = true; }
  }
  doc.defaultView = { matchMedia: () => motion, IntersectionObserver: observer ? Observer : undefined };
  return { element, doc, motion, calls, docEvents, motionEvents,
    intersect(value, ratio = value ? 1 : 0) { callback([{target: element, isIntersecting:value, intersectionRatio:ratio}]); },
    hide(value) { doc.hidden = value; docEvents.get("visibilitychange")?.(); },
    reduce(value) { motion.matches = value; motionEvents.get("change")?.(); },
    disconnected: () => disconnected,
  };
}

test("activity runs only in viewport, visible tab and allowed motion", () => {
  const f = fixture();
  const stop = observeActivity(f.element, active => f.calls.push(active));
  f.intersect(true, 0); // edge entry must activate at threshold 0
  assert.deepEqual(f.calls, [false, true]);
  f.intersect(true); f.intersect(true);
  f.hide(true); f.hide(false);
  f.reduce(true); f.reduce(false);
  f.intersect(false); f.intersect(true);
  stop(); stop(); f.intersect(true);
  assert.deepEqual(f.calls, [false,true,false,true,false,true,false,true,false]);
  assert.equal(f.docEvents.size,0);
  assert.equal(f.motionEvents.size,0);
  assert.equal(f.disconnected(),true);
});

test("countdown ignores motion preference but still pauses offscreen", () => {
  const f = fixture({ reduced:true });
  const stop = observeActivity(f.element, active => f.calls.push(active), { respectMotion:false });
  f.intersect(true); f.reduce(false); f.hide(true); f.hide(false); stop();
  assert.deepEqual(f.calls,[false,true,false,true,false]);
  assert.equal(f.motionEvents.size,0);
});

test("fallback without IntersectionObserver still respects tab and motion", () => {
  const f = fixture({observer:false,hidden:true});
  const stop = observeActivity(f.element, active => f.calls.push(active));
  f.hide(false); f.reduce(true); f.reduce(false); stop();
  assert.deepEqual(f.calls,[false,true,false,true,false]);
});

test("missing element is safe", () => {
  const dispose = observeActivity(null, () => assert.fail("unexpected activity"));
  dispose();
});
