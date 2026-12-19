import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parseEdition, editionDigest, latin } from "../../src/lib/edition";
import { notes } from "../../src/lib/notes";
import { byId } from "../../src/lib/library";
const raw = readFileSync("public/editions/pmuni0002.txt", "utf8");
const works = parseEdition(raw);
it("protects the exact copy, including header, against unnoticed replacement", () => {
  expect(createHash("sha256").update(raw).digest("hex")).toBe(editionDigest);
  expect(() =>
    parseEdition(raw.replace("provided this header page", "")),
  ).toThrow();
  expect(() => parseEdition(raw.replace("109.", "108."))).toThrow();
});
it("resolves all four source credits and every passage in PM order", () => {
  expect(works.map((b) => b.verses.length)).toEqual([109, 91, 30, 40]);
  for (const { title, invocation, verses } of works) {
    expect(byId.get(title.id)?.title).toEqual(title.ta);
    expect(byId.get(title.id)?.read).toContain("pmuni0002.html");
    expect(invocation.split("\n")).toHaveLength(title.count > 80 ? 2 : 4);
    for (const [i, v] of verses.entries()) {
      expect(v.number).toBe(i + 1);
      expect(v.text.split("\n").length).toBe(title.count > 80 ? 1 : 4);
      expect(v.text).not.toMatch(/[<>]/);
      expect(latin(v.text)).not.toMatch(/[\u0b80-\u0bff]/u);
    }
  }
});
it("retains the duplicated source number and separate reading positions", () => {
  expect(
    works[3].verses.slice(8, 12).map((v) => [v.number, v.sourceNumber]),
  ).toEqual([
    [9, 9],
    [10, 11],
    [11, 11],
    [12, 12],
  ]);
});
it("aligns notes to real verses, with a complete Aathichudi commentary", () => {
  expect(Object.keys(notes.aathichudi)).toHaveLength(109);
  for (const { title, verses } of works) {
    for (const [key, note] of Object.entries(notes[title.slug])) {
      expect(verses[Number(key) - 1]).toBeDefined();
      expect(note?.[0]).toMatch(/\p{Script=Tamil}/u);
      expect(note?.[1]).toMatch(/[a-z]/);
    }
  }
});
it("romanises vowels, consonant clusters, pure consonants and decomposed marks", () => {
  expect(latin("தமிழ்")).toBe("tamiḻ");
  expect(latin("ஊர்")).toBe("ūr");
  expect(latin("சொல்".normalize("NFD"))).toBe("col");
  expect(latin("அறம் செய விரும்பு.")).toBe("aṟam ceya virumpu.");
});
