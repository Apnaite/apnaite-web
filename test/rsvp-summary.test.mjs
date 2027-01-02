import assert from "node:assert/strict";
import test from "node:test";
import {
  attendanceFor,
  householdStatus,
  summarizeFunction,
} from "../src/features/invitations/events/rsvp-summary.ts";

const wedding = { functionId: "wedding", adults: 2, children: 1 };
const dinner = { functionId: "dinner", adults: 0, children: 0 };
const household = (seesFunctionIds, ...answers) => ({
  seesFunctionIds,
  reply: answers.length ? { answers } : null,
});

test("a mixed reply counts once in the overview and separately per function", () => {
  const family = household(["wedding", "dinner"], wedding, dinner);
  assert.equal(householdStatus(family), "attending");
  assert.equal(attendanceFor(family, "dinner"), "declined");
  assert.equal(householdStatus(household(["dinner"], dinner)), "declined");
});

test("a newly invited function needs a reply and does not cancel confirmed guests", () => {
  const family = household(["wedding", "dinner"], wedding);
  assert.equal(householdStatus(family), "pending");
  assert.equal(attendanceFor(family, "dinner"), "pending");
  assert.equal(attendanceFor(family, "wedding"), "attending");
});

test("function totals separate guests from households and ignore hidden answers", () => {
  const guests = [
    household(["wedding", "dinner"], wedding, dinner),
    household(["wedding"], { ...wedding, adults: 0, children: 0 }),
    household(["wedding"]),
    household(["dinner"], wedding, dinner),
    household(["dinner"]),
  ];
  assert.deepEqual(summarizeFunction(guests, "wedding"), {
    adults: 2,
    children: 1,
    attending: 1,
    declined: 1,
    pending: 1,
  });
  assert.deepEqual(summarizeFunction(guests, "dinner"), {
    adults: 0,
    children: 0,
    attending: 0,
    declined: 2,
    pending: 1,
  });
});
