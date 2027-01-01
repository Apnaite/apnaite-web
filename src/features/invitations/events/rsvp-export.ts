import type { FileContent, Row, Sheet } from "write-excel-file/browser";
import { attendanceFor, summarizeFunction } from "./rsvp-summary";
import type { RsvpDashboard } from "./types";

type Entry = (string | number | null)[];

function worksheet(
  name: string,
  title: string,
  caption: string,
  columns: [string, number][],
  rows: Entry[],
): Sheet<FileContent> {
  const data: Row[] = [
    [
      {
        value: title,
        type: String,
        columnSpan: columns.length,
        height: 32,
        backgroundColor: "#143F3A",
        textColor: "#FFF9EB",
        fontSize: 15,
        fontWeight: "bold",
        alignVertical: "center",
        indent: 1,
      },
    ],
    [
      {
        value: caption,
        columnSpan: columns.length,
        height: 24,
        backgroundColor: "#E6F1EC",
        textColor: "#235A4F",
        alignVertical: "center",
        indent: 1,
      },
    ],
    columns.map(([label]) => ({
      value: label,
      fontWeight: "bold",
      textColor: "#FFFFFF",
      backgroundColor: "#26665C",
      height: 30,
      alignVertical: "center",
      wrap: true,
    })),
  ];

  for (const [index, row] of rows.entries()) {
    data.push(
      row.map((value) => {
        const style = {
          backgroundColor: index % 2 ? "#F2F7F5" : "#FFFFFF",
          bottomBorderColor: "#DBE9E2",
          textColor: "#143F3A",
          alignVertical: "center",
        } as const;
        // Names, event titles and wishes are always literal text, even when they start with "=".
        if (typeof value === "string") return { ...style, value, type: String, wrap: true };
        return { ...style, value: value ?? undefined, type: Number, align: "center" };
      }),
    );
  }

  return {
    sheet: name,
    data,
    columns: columns.map(([, width]) => ({ width })),
    orientation: "landscape",
    showGridLines: false,
    stickyRowsCount: 3,
    autoFilter: rows.length > 0 && {
      from: { row: 3, column: 1 },
      to: { row: data.length, column: columns.length },
    },
  };
}

const statuses = { attending: "Attending", declined: "Declined", pending: "Pending" };
const sources = { PERSONAL: "Personal", GROUP: "Group", OPEN: "Open" };

export async function downloadRsvps(title: string, data: RsvpDashboard): Promise<void> {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const summary: Entry[] = [];
  const details: Entry[] = [];

  for (const item of data.functions) {
    const when = [item.date, item.startTime].filter(Boolean).join("  ");
    const { adults, children, attending, declined, pending } = summarizeFunction(
      data.households,
      item.id,
    );
    summary.push([
      item.name,
      when,
      adults,
      children,
      adults + children,
      attending,
      declined,
      pending,
    ]);

    for (const household of data.households) {
      const status = attendanceFor(household, item.id);
      if (status === "uninvited") continue;
      const { reply } = household;
      const answer = reply?.answers.find((entry) => entry.functionId === item.id);
      details.push([
        item.name,
        when,
        household.name,
        sources[household.kind],
        statuses[status],
        answer?.adults ?? null,
        answer?.children ?? null,
        answer ? answer.adults + answer.children : null,
        answer && reply ? reply.name : null,
        answer && reply ? reply.wish : null,
      ]);
    }
  }

  const filename = title
    .replace(/[^\p{L}\p{M}\p{N} -]/gu, " ")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
  const date = new Date().toISOString().slice(0, 10);
  await writeExcelFile([
    worksheet(
      "Headcounts",
      title,
      "Confirmed guests per function. Response counts refer to households.",
      [
        ["Function", 27],
        ["Date and time", 23],
        ["Adults", 13],
        ["Children", 14],
        ["Total guests", 17],
        ["Attending", 16],
        ["Declined", 15],
        ["Pending", 15],
      ],
      summary,
    ),
    worksheet(
      "Households",
      title,
      "One row per invited household and function. Empty counts mean the household hasn't replied yet.",
      [
        ["Function", 27],
        ["Date and time", 23],
        ["Household", 27],
        ["Link type", 15],
        ["Response", 17],
        ["Adults", 13],
        ["Children", 14],
        ["Total guests", 17],
        ["Replied by", 26],
        ["Message", 55],
      ],
      details,
    ),
  ]).toFile("RSVP-" + (filename ? filename + "-" : "") + date + ".xlsx");
}
