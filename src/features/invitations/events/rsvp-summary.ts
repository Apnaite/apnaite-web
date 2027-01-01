import type { GuestListFunction, RsvpHousehold } from "./types";

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export function functionTime(item: GuestListFunction) {
  const date = item.date && day.format(new Date(item.date + "T00:00:00Z"));
  const [h, m] = item.startTime?.split(":") ?? [];
  const time = h && (Number(h) % 12 || 12) + ":" + m + (Number(h) < 12 ? " am" : " pm");
  return [date, time].filter(Boolean).join(" · ");
}

export function attendanceFor(household: RsvpHousehold, functionId: string) {
  if (!household.seesFunctionIds.includes(functionId)) return "uninvited";
  const answer = household.reply?.answers.find((item) => item.functionId === functionId);
  if (!answer) return "pending";
  return answer.adults + answer.children > 0 ? "attending" : "declined";
}

// A family that joins some functions and declines others is attending.
// If the host added another function after the reply, it still needs an answer.
export function householdStatus(household: RsvpHousehold) {
  const states = household.seesFunctionIds.map((id) => attendanceFor(household, id));
  if (!states.length || states.includes("pending")) return "pending";
  return states.includes("attending") ? "attending" : "declined";
}

export type RsvpFilter = "all" | ReturnType<typeof householdStatus>;

// Guest counts are meaningful per function. Adding across functions would count
// the same family more than once. The three response counters count households.
export function summarizeFunction(households: RsvpHousehold[], functionId: string) {
  const totals = { adults: 0, children: 0, attending: 0, declined: 0, pending: 0 };
  for (const household of households) {
    const status = attendanceFor(household, functionId);
    if (status === "uninvited") continue;
    totals[status]++;
    const answer = household.reply?.answers.find((item) => item.functionId === functionId);
    if (answer) {
      totals.adults += answer.adults;
      totals.children += answer.children;
    }
  }
  return totals;
}
