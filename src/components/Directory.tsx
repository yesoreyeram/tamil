import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import directory from "../../public/data/v1/nationalised.json";
import { books, transliterate } from "../lib/library";
const root = "https://tamildigitallibrary.in/nationalisedbooks/";
const years = [...new Set(directory.authors.map((a) => a.year))];
const aliases: Record<number, string> = {
  215: "subramania bharati bharathi bharathiyar bharathiar",
  208: "kalki krishnamurthy",
  191: "bharathidasan bharatidasan",
  14: "anna annadurai",
  207: "kalaignar karunanidhi",
  31: "pudhumaipithan pudhumaipiththan",
  193: "devaneya pavanar",
  209: "sivagnanam",
};
const normal = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\d]/gu, "");
const authors = directory.authors.map((a) => {
  const keyword = a.id === 215 ? "பாரதியார்" : a.name;
  return {
    ...a,
    keyword,
    search: [a.name, transliterate(a.name), aliases[a.id] ?? ""].map(normal),
    related: books.some((b) => b.author.includes(keyword)),
  };
});
export default function Directory({ en }: { en: boolean }) {
  const t = (ta: string, eng: string) => (en ? eng : ta);
  const [term, setTerm] = useState("");
  const [year, setYear] = useState("");
  const rows = authors.filter(
    (a) =>
      (!year || String(a.year) === year) &&
      a.search.some((s) => s.includes(normal(term))),
  );
  return (
    <section className="wrap browser directory">
      <h1>{t("நாட்டுடைமை", "Nationalized authors")}</h1>
      <p>
        {t(
          "தமிழ் இணையக் கல்விக்கழகத்தின் பட்டியலில் உள்ள ஆசிரியர்கள். ஒவ்வொரு பதிப்பின் பயன்பாட்டு உரிமையையும் தனியே சரிபார்க்கவும்.",
          "Authors listed by the Tamil Virtual Academy, grouped by the year in its index. Check each edition’s reuse terms separately.",
        )}
      </p>
      <a href={directory.source}>
        {t("தமிழ் மின் நூலகம்", "Tamil Digital Library")}{" "}
        <ArrowUpRight aria-hidden="true" className="inline-block" size={15} /> ·{" "}
        {directory.accessed}
      </a>
      <div className="filters">
        <div className="find-verse">
          <Search size={18} />
          <input
            type="search"
            value={term}
            placeholder={t("ஆசிரியரைத் தேடுக", "Find an author")}
            aria-label={t("ஆசிரியர்", "Author")}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          aria-label={t("ஆண்டு", "Year")}
        >
          <option value="">{t("எல்லா ஆண்டுகளும்", "All years")}</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        {(term || year) && (
          <button
            onClick={() => {
              setTerm("");
              setYear("");
            }}
          >
            {t("மீட்டமை", "Reset")}
          </button>
        )}
      </div>
      <p aria-live="polite" className="count">
        {rows.length} {t("ஆசிரியர்கள்", "authors")}
      </p>
      <div className="list">
        {rows.map((a) => (
          <article key={a.id}>
            <a href={root + "year-authors/" + a.year} className="index">
              <span>
                {a.year}{" "}
                <ArrowUpRight
                  aria-hidden="true"
                  className="inline-block"
                  size={15}
                />
              </span>
            </a>
            <h3 lang="ta">{a.name}</h3>
            <div>
              <a
                href={root + "author-detail/" + a.id}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("ஆசிரியர் விவரம்", "Source profile")}{" "}
                <ArrowUpRight size={15} />
              </a>
              {a.related && (
                <a href={"#library?q=" + encodeURIComponent(a.keyword)}>
                  {t("நூலகத்தில் தேடுக", "Search library")} →
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
