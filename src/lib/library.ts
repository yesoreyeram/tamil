import MiniSearch from "minisearch";
import entries from "../../public/data/v1/works.json";
import type { Entry } from "./schema";
export const books: Entry[] = entries;
export const byId = new Map(books.map((b) => [b.id, b]));
export const featured = [
  "pm-b490b9d53be0",
  "pm-df48f4828755",
  "pm-8a369953ef34",
  "pm-310a152c8dfc",
  "pm-742c4d7e7fd2",
  "pm-cb9a4e9ae754",
];
export const recordings: Record<string, string> = {
  [featured[0]]:
    "https://librivox.org/the-sacred-kurral-of-tiruvalluva-nayanar-by-thiruvalluvar/",
  [featured[5]]: "https://librivox.org/tiruppavai-by-andal/",
};
export const recommendations = [
  ["திருக்குறள்", "Thirukkural", "திருவள்ளுவர்", "Thiruvalluvar"],
  ["ஆத்திசூடி", "Aathichudi", "ஔவையார்", "Avvaiyar"],
  ["சிலப்பதிகாரம்", "Silappathikaram", "இளங்கோ அடிகள்", "Ilango Adigal"],
  ["புறநானூறு", "Purananuru", "பல்வேறு புலவர்கள்", "Various poets"],
  ["பொன்னியின் செல்வன்", "Ponniyin Selvan", "கல்கி", "Kalki"],
  ["திருப்பாவை", "Tiruppavai", "ஆண்டாள்", "Andal"],
];
export const genres = [
  ["நீதிநெறி", "Ethics", /நீதி|அறநூல்/],
  ["சங்க இலக்கியம்", "Sangam", /சங்ககால|எட்டுத்தொகை|பத்துப்பாட்டு/],
  ["காப்பியம்", "Epics", /காப்பிய|காவிய|இதிகாச/],
  ["சித்தர் இலக்கியம்", "Siddha", /சித்தர்|மருத்துவ/],
  ["இலக்கணம்", "Grammar", /இலக்கண/],
  ["சமயம்", "Religion", /சமய|சைவ|வைணவ|புராண|பக்தி/],
  ["புதினம்", "Novels", /நாவல்|புதின/],
  ["சிறுகதை", "Short stories", /சிறுகதை/],
  ["கவிதை", "Poetry", /கவிதை|பாடல்|பாட்டு/],
  ["நாடகம்", "Drama", /நாடக/],
  ["கட்டுரை", "Essays", /கட்டுரை/],
  ["வரலாறு", "History", /வரலாறு|சரித்திர/],
  ["பிற", "Other", /.*/],
] as const;
export function category(b: Entry) {
  return genres.findIndex((g) => g[2].test(b.genre));
}
export const periods = [
  [
    "சங்க இலக்கியம்",
    "Sangam",
    "300 BCE – 300 CE",
    [28, 38, 57, 63, 64, 67, 110, 296, 490],
  ],
  [
    "அறநூல்கள், காப்பியங்கள்",
    "Didactic works & epics",
    "300 – 600",
    [1, 16, 24, 25, 29, 36, 46, 47, 48, 56, 111, 141],
  ],
  ["பக்தி இலக்கியம்", "Bhakti", "600 – 900", [3, 5, 6, 7, 54]],
  ["இடைக்காலம்", "Medieval", "900 – 1300", [2, 8, 15, 55]],
  ["சிற்றிலக்கியம்", "Later medieval", "1300 – 1800", [23, 40, 43, 45]],
  ["காலனித்துவக் காலம்", "Colonial", "1500 – 1947", [18, 31, 34]],
  ["மறுமலர்ச்சி", "Renaissance", "1800 – 1950", [12, 14, 21, 37, 49]],
  ["தற்காலம்", "Contemporary", "1950 – …", [11, 169, 330]],
] as const;
export function inPeriod(b: Entry, i: number) {
  const ids: readonly number[] | undefined = periods[i]?.[3];
  return ids?.includes(Number(b.no)) ?? false;
}
const aliases: Record<string, string> = {
  "1": "thirukural tirukkural kural valluvan valluvar திருவள்ளுவன்",
  "2": "avvai auvaiyar avvaiyar அவ்வையார் ஔவையார்",
  "3": "thiruvasagam manikkavasagar",
  "4": "thirumanthiram thirumoolar",
  "12": "bharathi bharathiyar bharati desiya geethangal",
  "16": "naladiyar",
  "28": "ainkurunuru",
  "38": "pathitrupathu",
  "46": "silapathikaram cilappatikaram",
  "49": "bharathiyar kannan",
  "57": "purananooru purananuru",
  "62": "valayapathi",
  "67": "thirumurugatrupadai",
  "76": "siddhar",
  "100": "tolkappiyam tholkappiyam",
  "110": "kurunthogai kuruntokai",
  "111": "silappathikaram ilango",
  "141": "manimekalai",
  "169": "ponniyin selvan kalki",
  "296": "natrinai",
  "490": "akananuru agananuru",
};
const vowels = "அஆஇஈஉஊஎஏஐஒஓஔ",
  sounds = ["a", "aa", "i", "ee", "u", "oo", "e", "e", "ai", "o", "o", "au"];
const consonants = "கஙசஞடணதநபமயரலவழளறனஜஷஸஹ",
  roman = [
    "k",
    "ng",
    "ch",
    "nj",
    "t",
    "n",
    "th",
    "n",
    "p",
    "m",
    "y",
    "r",
    "l",
    "v",
    "zh",
    "l",
    "r",
    "n",
    "j",
    "sh",
    "s",
    "h",
  ];
const marks = "ாிீுூெேைொோௌ்";
export function transliterate(text: string) {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i],
      con = consonants.indexOf(c),
      v = vowels.indexOf(c);
    if (con < 0) result += v < 0 ? c : sounds[v];
    else {
      const mark = i + 1 < text.length ? marks.indexOf(text[i + 1]) : -1;
      result += roman[con] + (sounds[mark + 1] ?? "");
      if (mark >= 0) i++;
    }
  }
  return result;
}
let index: MiniSearch | undefined;
function buildSearch() {
  const engine = new MiniSearch({
    fields: ["title", "author", "keywords", "genre"],
    tokenize: (s) =>
      s
        .normalize("NFC")
        .toLowerCase()
        .split(/[^\p{L}\p{M}\d]+/u)
        .filter(Boolean),
  });
  engine.addAll(
    books.map((b) => ({
      ...b,
      keywords: [
        aliases[b.no],
        recommendations[featured.indexOf(b.id)]?.join(" "),
        transliterate(b.title + " " + b.author),
        genres[category(b)][1],
        /பாரதி/.test(b.author) ? "bharathi bharathiyar bharati" : "",
        /கல்கி/.test(b.author) ? "kalki" : "",
      ].join(" "),
    })),
  );
  return engine;
}
function lookup(input: string): Entry[] {
  const q = input.trim().normalize("NFC").slice(0, 100);
  if (!q) return books;
  if (/^#?\d+$/.test(q))
    return books.filter((b) => b.no === q.replace("#", ""));
  index ??= buildSearch();
  const found = index.search(q, {
    prefix: true,
    combineWith: "AND",
    boost: { title: 5, author: 2 },
    fuzzy: (term) => (/^[a-z]{6,}$/.test(term) ? 0.18 : false),
  });
  const exact = books.filter(
    (b) => b.title.includes(q) || b.author.includes(q),
  );
  return [
    ...new Set([
      ...exact.filter((b) => b.title === q),
      ...books.filter(
        (b) =>
          recommendations[featured.indexOf(b.id)]?.[1].toLowerCase() ===
            q.toLowerCase() ||
          aliases[b.no]?.split(" ").includes(q.toLowerCase()),
      ),
      ...found.map((r) => byId.get(r.id)!),
      ...exact,
    ]),
  ];
}

// Keep the last result while typing, without retaining a history of user queries.
let last: { query: string; rows: Entry[] } | undefined;
export function search(query: string) {
  if (last?.query !== query) last = { query, rows: lookup(query) };
  return last.rows;
}
