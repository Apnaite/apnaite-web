import assert from "node:assert/strict";
import test from "node:test";

import { catalogueGrid } from "../src/features/invitations/collection/catalogue-grid.ts";

function design(id, kind = "animated") {
  return { templateId: id, title: id, kind, design: { id, description: "", style: "" } };
}

const ram = design("ram-mandir");
const sheesh = design("sheesh-mahal");
const lake = design("shikara-lake");
const garden = design("mor-bagh");
const card = design("ivory-marigold", "paper");
const film = design("sawan", "video");
const lane = (id, ...items) => ({ id, items, title: id });

test("the animated grid prioritises the four covers without changing the shared catalogue", () => {
  const lanes = [
    lane("video", film),
    lane("night", sheesh),
    lane("gardens", garden),
    lane("paper", card),
    lane("far", lake),
    lane("tradition", ram),
  ];
  const grid = catalogueGrid(lanes);
  assert.deepEqual(grid.byFormat.animated, [ram, sheesh, lake, garden]);
  assert.deepEqual(grid.byFormat.video, [film]);
  assert.deepEqual(grid.byFormat.paper, [card]);
  assert.deepEqual(grid.items, [film, sheesh, garden, card, lake, ram]);
});

test("styles may overlap while each enabled design appears once in All", () => {
  const grid = catalogueGrid([lane("night", sheesh), lane("gardens", garden)]);
  assert.deepEqual(grid.byFormat.animated, [sheesh, garden]);
  assert.deepEqual(
    grid.groups.map((group) => group.id),
    ["palaces", "floral", "night"],
  );
  assert.deepEqual(
    grid.groups.map((group) => group.items),
    [[sheesh], [garden], [sheesh]],
  );
  assert.match(grid.searchText.get(sheesh), /palaces/);
});

test("temples and water filters exclude other traditional and mountain designs", () => {
  const snow = design("cedar-snow");
  const marigold = design("shubh-vivah");
  const grid = catalogueGrid([lane("far", snow, lake), lane("tradition", marigold, ram)]);
  const group = (id) => grid.groups.find((group) => group.id === id).items;
  assert.deepEqual(group("temples"), [ram]);
  assert.deepEqual(group("tradition"), [marigold]);
  assert.deepEqual(group("water"), [lake]);
  assert.deepEqual(group("hills"), [snow]);
});
