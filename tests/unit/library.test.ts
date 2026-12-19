import { it, expect } from "vitest";
import { extract } from "../../scripts/parse";
import { catalogue } from "../../src/lib/schema";
import {
  books,
  search,
  featured,
  recordings,
  byId,
  transliterate,
  category,
} from "../../src/lib/library";
import meta from "../../public/data/v1/source.json";
it("matches the audited source snapshot and resolves every display key", () => {
  expect(catalogue.parse(books)).toHaveLength(meta.records);
  expect(books.filter((b) => b.read.length)).toHaveLength(meta.read);
  expect(books.filter((b) => b.pdf.length)).toHaveLength(meta.pdf);
  expect(books.every((b) => category(b) >= 0)).toBe(true);
  for (const key of [...featured, ...Object.keys(recordings)])
    expect(byId.has(key)).toBe(true);
});
it("preserves separate titles with the same Project Madurai number and unavailable editions", () => {
  expect(search("#2")).toHaveLength(4);
  expect(search("499")[0].read).toEqual([]);
  expect(search("169")[0].pdf.length).toBeGreaterThan(1);
});
it.each(["திருக்குறள்", "thirukural", "tirukkural", "Valluvan", "Thirukkural"])(
  "finds the Kural via %s",
  (q) => expect(search(q)[0].title).toBe("திருக்குறள்"),
);
it("keeps Tamil input intact and indexes Roman forms", () => {
  expect(transliterate("தமிழ்")).toEqual("thamizh");
  expect(search("கல்கி").some((b) => b.no === "169")).toBe(true);
  expect(search("zzzzqqqqzx")).toHaveLength(0);
});
it("rejects foreign URLs, repeated identities and invalid source columns", () => {
  const row =
    '<tr><td>1</td><td>நூல்</td><td></td><td></td><td><a href="https://example.org/x.pdf">x</a></td><td><a href="/pm_etexts/utf8/pmuni0001.html">read</a></td></tr>';
  const table = (html: string) =>
    '<table id="sortabletable">' + html + "</table>";
  const { rows, rejected } = extract(table(row));
  expect(rows[0].pdf).toEqual([]);
  expect(rows[0].read).toEqual(["pmuni0001.html"]);
  expect(rejected).toHaveLength(1);
  expect(() => extract(table(row + row))).toThrow();
  expect(() => extract(table("<tr><td></td></tr>"))).toThrow();
  expect(() => extract("<html/>")).toThrow();
});

import directory from "../../public/data/v1/nationalised.json";
it("retains distinct official profiles and catalogue years", () => {
  const authors = directory.authors;
  expect(new Set(authors.map((a) => a.id)).size).toBe(authors.length);
  expect(authors.length).toBeGreaterThanOrEqual(196);
  expect(new Set(authors.map((a) => a.year)).size).toBeGreaterThanOrEqual(26);
  expect(
    authors.every(
      (a) => a.name.trim() && Number.isInteger(a.id) && a.year >= 1948,
    ),
  ).toBe(true);
});
