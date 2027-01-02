import assert from "node:assert/strict";
import test from "node:test";
import {
  chooseSide,
  partnerLabels,
  sampleForSide,
} from "../src/features/invitations/bloom/family-order.ts";

test("the bride comes first by default, even on covers with a groom-first example", () => {
  assert.deepEqual(partnerLabels(), ["Bride", "Groom"]);
  assert.deepEqual(partnerLabels("groom"), ["Groom", "Bride"]);
  for (const [slug, names, brideFirst] of [
    ["ram-mandir", ["Maithili", "Raghav"], true],
    ["qatra", ["Aanya", "Vihaan"], true],
    ["shubh-vivah", ["Arjun", "Meera"], false],
    ["rambagh-palace", ["Vivek", "Tanya"], false],
    ["blue-hour", ["Aarav", "Noor"], false],
  ]) {
    const sample = Object.freeze({ names: Object.freeze(names) });
    const other = [...names].reverse();
    assert.deepEqual(sampleForSide(slug, sample, "bride").names, brideFirst ? names : other);
    assert.deepEqual(sampleForSide(slug, sample, "groom").names, brideFirst ? other : names);
  }
});

test("changing the inviting side keeps names, formal names and blessings paired", () => {
  const draft = {
    invitingSide: "bride",
    names: ["Diya", "Kabir"],
    family: {
      hosts: "Both families",
      fullNames: ["Diya Sharma", ""],
      blessings: ["Asha", "Suraj"],
    },
    events: [{ title: "Engagement ceremony" }],
  };
  assert.equal(chooseSide(draft, "bride"), draft);
  const swapped = chooseSide(draft, "groom");
  assert.deepEqual(swapped.names, ["Kabir", "Diya"]);
  assert.deepEqual(swapped.family.fullNames, ["", "Diya Sharma"]);
  assert.deepEqual(swapped.family.blessings, ["Suraj", "Asha"]);
  assert.equal(swapped.family.hosts, draft.family.hosts);
  assert.equal(swapped.events, draft.events);
  assert.deepEqual(chooseSide(swapped, "bride"), draft);
});
