import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  categories,
  countryCodes,
  formatRatio,
  isPublishedCountryPair,
  ratioNeedsApprox,
} from "../src/data.js";

test("country area covers 24 countries with World Bank 2024 values", () => {
  const items = categories.area.items;
  assert.equal(items.length, 24);
  assert.equal(new Set(items.map((x) => x[0])).size, items.length);
  const snapshot = JSON.parse(
    readFileSync(
      new URL("../docs/worldbank-source-snapshot.json", import.meta.url),
    ),
  );
  const byId = new Map(snapshot.map((row) => [row.id, row]));
  for (const [id, , value] of items) {
    assert.equal(byId.get(id)?.value, value, id);
    assert.equal(byId.get(id)?.year, "2024", id);
    assert.ok(countryCodes[id], `country code for ${id}`);
  }
  // Korea-demand combinations are all selectable.
  for (const id of ["chn", "rus", "prk", "usa", "vnm", "tha", "jpn"])
    assert.ok(items.some((x) => x[0] === id), id);
  // Names localize through Intl.DisplayNames in all four languages.
  const name = (lang, id) =>
    new Intl.DisplayNames([lang], { type: "region" }).of(countryCodes[id]);
  assert.equal(name("ko", "kor"), "대한민국");
  assert.equal(name("ko", "chn"), "중국");
  assert.equal(name("ko", "prk"), "북한");
  assert.equal(name("ja", "prk"), "北朝鮮");
  assert.equal(name("es", "kor"), "Corea del Sur");
  assert.equal(name("en", "rus"), "Russia");
});

test("country pair pages publish demand combinations, not all 276 pairs", () => {
  for (const pair of [
    ["kor", "chn"],
    ["kor", "rus"],
    ["kor", "prk"],
    ["kor", "usa"],
    ["kor", "vnm"],
    ["kor", "tha"],
    ["jpn", "deu"], // pre-existing URL
    ["usa", "chn"],
    ["gbr", "fra"],
  ])
    assert.ok(isPublishedCountryPair(...pair), pair.join("-"));
  for (const pair of [
    ["sgp", "mng"],
    ["gbr", "ita"],
    ["esp", "mex"],
  ])
    assert.ok(!isPublishedCountryPair(...pair), pair.join("-"));
  const items = categories.area.items;
  let published = 0;
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++)
      if (isPublishedCountryPair(items[i][0], items[j][0])) published++;
  // 23 Korea pairs + 15 legacy pairs + 20 major-country pairs.
  assert.equal(published, 58);
});

test("ratios display rounded for readability, exact when exact", () => {
  const koreaJapan = 100460 / 377974.71;
  assert.equal(formatRatio(koreaJapan, "ko"), "0.27");
  assert.equal(formatRatio(1 / koreaJapan, "ko"), "3.8");
  assert.ok(ratioNeedsApprox(koreaJapan));
  assert.equal(formatRatio(17125190 / 100460, "ko"), "170");
  assert.equal(formatRatio(100460 / 120540, "ko"), "0.83");
  assert.equal(formatRatio(120540 / 100460, "ko"), "1.2");
  assert.equal(formatRatio(0.995, "en"), "0.99");
  assert.equal(formatRatio(97856, "en"), "97,900");
  assert.equal(formatRatio(1e-12, "en"), "1.0×10⁻¹²");
  assert.equal(formatRatio(0.001, "en"), "0.001");
  assert.ok(!ratioNeedsApprox(0.001));
  assert.ok(!ratioNeedsApprox(2.5));
  assert.ok(!ratioNeedsApprox(1000));
  assert.throws(() => formatRatio(0));
  assert.throws(() => formatRatio(NaN));
});
