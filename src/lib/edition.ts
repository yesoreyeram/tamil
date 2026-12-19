export const editionPath = "/tamil/editions/pmuni0002.txt";
export const editionDigest =
  "87dc0c549a8e8ee1b558f523594f9270087bb195b89f2ec2ba4d8a359fd4f525";
export const titles = [
  {
    id: "pm-df48f4828755",
    slug: "aathichudi",
    en: "Aathichudi",
    ta: "ஆத்திசூடி",
    count: 109,
  },
  {
    id: "pm-540739ad0765",
    slug: "kondrai-vendhan",
    en: "Kondrai Vendhan",
    ta: "கொன்றை வேந்தன்",
    count: 91,
  },
  {
    id: "pm-29266d8d6c70",
    slug: "moodhurai",
    en: "Moodhurai",
    ta: "மூதுரை",
    count: 30,
  },
  {
    id: "pm-c902692a7a39",
    slug: "nalvazhi",
    en: "Nalvazhi",
    ta: "நல்வழி",
    count: 40,
  },
] as const;
export type Title = (typeof titles)[number];
export type Verse = {
  number: number;
  sourceNumber: number;
  text: string;
  section: string;
};
export type Reading = { title: Title; invocation: string; verses: Verse[] };
export const findTitle = (id: string) => titles.find((t) => t.id === id);
export function readerLink(book: Title, n?: number) {
  return "#read/" + book.slug + (n ? "?v=" + n : "");
}

// Only the checked-in PM 2 witness has this layout. Extract plain text, never mount source HTML.
export function parseEdition(raw: string): Reading[] {
  const lines = raw
    .split(/\r?\n/)
    .map((s) => s.replace(/<[^>]*>/g, "").trim())
    .filter(Boolean);
  if (
    !lines.some((s) => s.includes("provided this header page is kept intact"))
  )
    throw Error("Missing redistribution notice");
  const starts = titles.map((t) =>
    lines.indexOf(
      "கடவுள் வாழ்த்து",
      lines.findIndex((l) => /^\d\.\s+/.test(l) && l.endsWith(t.ta)),
    ),
  );
  return titles.map((title, i) => {
    const from = starts[i];
    if (from < 1 || !lines[from - 1].endsWith(title.ta))
      throw Error("Unexpected edition heading");
    const short = i < 2;
    const invocation = lines.slice(from + 1, from + (short ? 3 : 5)).join("\n");
    const end =
      i === 3
        ? lines.findIndex((l) => l.startsWith("This page was first put up"))
        : starts[i + 1] - 1;
    const body = lines.slice(from + (short ? 3 : 5), end);
    let section = "";
    const verses: Verse[] = [];
    function add(sourceNumber: number, text: string) {
      const duplicateEleven =
        title.slug === "nalvazhi" &&
        verses.length === 9 &&
        sourceNumber === 11 &&
        text.startsWith("ஆண்டாண்டு");
      const number = duplicateEleven ? 10 : sourceNumber;
      if (number !== verses.length + 1 || !text)
        throw Error("Invalid verse sequence: " + title.en + " " + number);
      verses.push({ number, sourceNumber, section, text });
    }
    if (short) {
      for (const line of body) {
        if (line.endsWith("வருக்கம்")) {
          section = line;
          continue;
        }
        const match = line.match(/^(\d+)\.\s*(.+)$/);
        if (!match || !section) throw Error("Invalid maxim " + line);
        add(Number(match[1]), match[2]);
      }
    } else {
      if (body.length % 4)
        throw Error("Unexpected poem length " + title.en + " " + body.length);
      for (let p = 0; p < body.length; p += 4) {
        const match = body[p + 3].match(/^(.*?)\s*(\d+)$/);
        if (!match) throw Error("Missing poem number " + body[p + 3]);
        add(Number(match[2]), [...body.slice(p, p + 3), match[1]].join("\n"));
      }
    }
    if (verses.length !== title.count) throw Error("Incomplete " + title.en);
    return { title, invocation, verses };
  });
}

const independent: Record<string, string> = {
  அ: "a",
  ஆ: "ā",
  இ: "i",
  ஈ: "ī",
  உ: "u",
  ஊ: "ū",
  எ: "e",
  ஏ: "ē",
  ஐ: "ai",
  ஒ: "o",
  ஓ: "ō",
  ஔ: "au",
  ஃ: "ḵ",
};
const consonants: Record<string, string> = {
  க: "k",
  ங: "ṅ",
  ச: "c",
  ஞ: "ñ",
  ட: "ṭ",
  ண: "ṇ",
  த: "t",
  ந: "n",
  ப: "p",
  ம: "m",
  ய: "y",
  ர: "r",
  ல: "l",
  வ: "v",
  ழ: "ḻ",
  ள: "ḷ",
  ற: "ṟ",
  ன: "ṉ",
  ஜ: "j",
  ஸ: "s",
  ஹ: "h",
  ஷ: "ṣ",
  ஶ: "ś",
};
const marks: Record<string, string> = {
  "ா": "ā",
  "ி": "i",
  "ீ": "ī",
  "ு": "u",
  "ூ": "ū",
  "ெ": "e",
  "ே": "ē",
  "ை": "ai",
  "ொ": "o",
  "ோ": "ō",
  "ௌ": "au",
  "்": "",
};
// Graphemic rendering. Keep the original spelling and punctuation visible alongside it.
export function latin(input: string) {
  const text = input.normalize("NFC");
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i],
      base = consonants[c];
    if (!base) {
      result += independent[c] ?? c;
      continue;
    }
    const vowel = marks[text[i + 1]];
    result += base + (vowel ?? "a");
    if (vowel !== undefined) i++;
  }
  return result;
}
