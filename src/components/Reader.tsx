import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  BookOpenText,
  Check,
  Copy,
  Search,
} from "lucide-react";
import {
  editionPath,
  latin,
  parseEdition,
  readerLink,
  titles,
  type Title,
  type Reading,
  type Verse,
} from "../lib/edition";
import { notes, glossary } from "../lib/notes";
import { restore, store } from "../lib/preferences";

type Options = { en: boolean; title: Title; requested: string | null };
const positionKey = (title: Title) => "verse." + title.slug;
function position(title: Title, value: string | null) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= title.count ? n : 1;
}
export default function Reader(props: Options) {
  const { title, en } = props;
  const [reading, setReading] = useState<Reading>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    const abort = new AbortController();
    fetch(editionPath, { signal: abort.signal })
      .then((r) => {
        if (!r.ok) throw Error("Edition unavailable");
        return r.text();
      })
      .then((text) => {
        const book = parseEdition(text).find((b) => b.title.id === title.id);
        if (!book) throw Error("Missing book");
        if (!abort.signal.aborted) setReading(book);
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, [title]);
  if (!reading)
    return (
      <section className="wrap browser" role="status">
        {failed ? (
          <>
            <p>
              {en
                ? "The edition could not be loaded."
                : "பதிப்பைத் திறக்க முடியவில்லை."}
            </p>
            <a className="back" href={"#" + title.id}>
              {en ? "Other reading options" : "வேறு பதிப்புகள்"}
            </a>
          </>
        ) : en ? (
          "Opening the book…"
        ) : (
          "நூல் திறக்கிறது…"
        )}
      </section>
    );
  return <Book {...props} book={reading} />;
}
function Book({ book, title, en, requested }: Options & { book: Reading }) {
  const t = (ta: string, english: string) => (en ? english : ta);
  const [saved] = useState(() => position(title, restore(positionKey(title))));
  const current = position(title, requested ?? String(saved));
  const verse = book.verses[current - 1];
  const [size, setSize] = useState(() =>
    Math.min(36, Math.max(18, Number(restore("reader.size")) || 24)),
  );
  const [roman, setRoman] = useState(() => restore("reader.latin") !== "off");
  const [meaning, setMeaning] = useState(
    () => restore("reader.meaning") !== "off",
  );
  const [copied, setCopied] = useState(0);
  const [filter, setFilter] = useState("");
  const note = notes[title.slug][current];
  const words = glossary.filter(([word]) => verse.text.includes(word));
  const label = t("பாடல்", "Verse");
  const count = Object.keys(notes[title.slug]).length;
  const hasNote = count === title.count;
  const normalized = filter.trim().normalize("NFC").toLowerCase();
  const matches = normalized
    ? book.verses.filter((v) =>
        [
          v.text,
          latin(v.text),
          String(v.number),
          ...(notes[title.slug][v.number] ?? []),
        ].some((s) => s.normalize("NFC").toLowerCase().includes(normalized)),
      )
    : [];
  useEffect(() => {
    store(positionKey(title), String(current));
  }, [title, current]);
  function go(n: number) {
    const dest = position(title, String(n));
    setCopied(0);
    setFilter("");
    window.location.assign(readerLink(title, dest));
  }
  function resize(next: number) {
    setSize(next);
    store("reader.size", String(next));
  }
  function copy() {
    const url = location.href.split("#")[0] + readerLink(title, current);
    if (!navigator.clipboard) {
      window.prompt(t("இணைப்பு", "Link"), url);
      return;
    }
    navigator.clipboard
      .writeText(url)
      .then(() => setCopied(current))
      .catch(() => window.prompt(t("இணைப்பு", "Link"), url));
  }
  function verseLabel(v: Verse) {
    return v.number + " · " + v.text.split("\n")[0];
  }
  return (
    <section className="wrap study">
      <div className="study-top">
        <a href={"#" + title.id} className="back">
          <ArrowLeft size={17} />
          {t("நூல் விவரம்", "Book details")}
        </a>
        <select
          aria-label={t("நூல்", "Book")}
          value={title.slug}
          onChange={(e) =>
            window.location.assign(readerLink(titles[e.target.selectedIndex]))
          }
        >
          {titles.map((b) => (
            <option key={b.slug} value={b.slug}>
              {t(b.ta, b.en)}
            </option>
          ))}
        </select>
      </div>
      <div className="study-title">
        <span className="eyebrow">
          <BookOpenText size={17} />
          {t("ஔவையார்", "Avvaiyar")} · Project Madurai 02
        </span>
        <h1 lang="ta">{title.ta}</h1>
      </div>
      <div className="study-controls">
        <select
          value={current}
          aria-label={t("பாடலைத் தேர்ந்தெடு", "Go to verse")}
          onChange={(e) => go(Number(e.target.value))}
        >
          {book.verses.map((v) => (
            <option value={v.number} key={v.number}>
              {verseLabel(v)}
            </option>
          ))}
        </select>
        <div className="tools">
          <button
            aria-label={"A− " + t("எழுத்தைக் குறை", "Smaller text")}
            disabled={size <= 18}
            onClick={() => resize(size - 2)}
          >
            A−
          </button>
          <button
            aria-label={"A+ " + t("எழுத்தைப் பெருக்கு", "Larger text")}
            disabled={size >= 36}
            onClick={() => resize(size + 2)}
          >
            A+
          </button>
          <button
            className="icon"
            onClick={copy}
            aria-label={t("பாடல் இணைப்பை நகலெடு", "Copy verse link")}
          >
            {copied === current ? <Check /> : <Copy />}
          </button>
        </div>
      </div>
      <div className="study-options">
        <label>
          <input
            type="checkbox"
            checked={roman}
            onChange={() => {
              setRoman(!roman);
              store("reader.latin", roman ? "off" : "on");
            }}
          />
          {t("ஒலிபெயர்ப்பு", "Romanisation")}
        </label>
        <label>
          <input
            type="checkbox"
            checked={meaning}
            onChange={() => {
              setMeaning(!meaning);
              store("reader.meaning", meaning ? "off" : "on");
            }}
          />
          {t("விளக்கம்", "Explanation")}
        </label>
        <small>
          {hasNote
            ? t("அனைத்திற்கும் விளக்கம்", "All verses annotated")
            : t(count + " பாடல்களுக்கு விளக்கம்", count + " verses annotated")}
        </small>
      </div>
      <article className="paper" aria-live="polite">
        <div className="reading-location">
          <span>
            {label} {current} / {title.count}
          </span>
          <span lang="ta">{verse.section}</span>
        </div>
        <progress max={title.count} value={current} aria-label={label} />
        <div className={meaning && note ? "passage parallel" : "passage"}>
          <div>
            <h3 lang="ta" style={{ fontSize: size }}>
              {verse.text}
            </h3>
            {roman && (
              <p className="roman" lang="ta-Latn">
                {latin(verse.text)}
              </p>
            )}
          </div>
          {meaning && note && (
            <div className="explanation">
              <p lang="ta">{note[0]}</p>
              <p lang="en">{note[1]}</p>
            </div>
          )}
        </div>
        {meaning && !note && (
          <p className="unavailable">
            {t(
              "இந்தப் பாடலுக்கு இன்னும் விளக்கம் இல்லை.",
              "This verse has no editorial explanation yet.",
            )}
          </p>
        )}
        {words.length > 0 && (
          <details className="gloss" key={current}>
            <summary>
              {t("சொற்பொருள்", "Glossary")} · {words.map((w) => w[0]).join(", ")}
            </summary>
            {words.map(([word, ta, eng]) => (
              <p key={word}>
                <b>{word}</b> · {ta} · {eng}
              </p>
            ))}
          </details>
        )}
        {title.slug === "nalvazhi" && [10, 11].includes(current) && (
          <p className="source-note">
            {t(
              "மூலப் பதிப்பில் 10, 11 ஆகிய இரு பாடல்களுக்கும் 11 என எண் இடப்பட்டுள்ளது. இங்கு வரிசைப்படி எண்ணியுள்ளோம்.",
              "Project Madurai labels both the tenth and eleventh poems 11. Navigation uses their reading order.",
            )}
          </p>
        )}
        <div className="turn">
          <button
            type="button"
            disabled={current === 1}
            onClick={() => go(current - 1)}
          >
            <ArrowLeft size={17} />
            {t("முந்தையது", "Previous")}
          </button>
          {current < title.count ? (
            <button
              type="button"
              className="primary"
              onClick={() => go(current + 1)}
            >
              {t("அடுத்தது", "Next")}
              <ArrowRight />
            </button>
          ) : (
            <a className="primary" href={"#" + title.id}>
              {t("முடிவு", "Finish")}
              <Check />
            </a>
          )}
        </div>
      </article>
      <details className="intro-poem">
        <summary>{t("கடவுள் வாழ்த்து", "Opening invocation")}</summary>
        <p lang="ta">{book.invocation}</p>
        {roman && <p className="roman">{latin(book.invocation)}</p>}
      </details>
      <div className="find-verse">
        <Search size={18} />
        <input
          type="search"
          aria-label={t("நூலில் தேடு", "Search this book")}
          placeholder={t("நூலில் தேடு", "Search this book")}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          maxLength={100}
        />
      </div>
      {normalized && (
        <div className="verse-results">
          {matches.length === 0
            ? t("பாடல்கள் இல்லை", "No verses found")
            : matches.map((v) => (
                <button
                  key={v.number}
                  onClick={() => {
                    go(v.number);
                    window.scrollTo(0, 0);
                  }}
                >
                  {verseLabel(v)}
                </button>
              ))}
        </div>
      )}
      <details className="witness">
        <summary>{t("பதிப்பும் விளக்கமும்", "Edition and notes")}</summary>
        <p>
          {t(
            "மதுரைத் திட்டம் · மின்னூல் 2 · மின்னாக்கம் மற்றும் மெய்ப்புச் சரிபார்ப்பு",
            "Project Madurai · Edition 2 · Preparation and proofreading",
          )}{" "}
          — Dr. K. Kalyanasundaram, 2001 (Unicode revision 2002).
        </p>
        <p>
          {t(
            "மூலப் பாடல்களின் சொற்களை மாற்றவில்லை. விளக்கங்கள் இத்தளத்தின் எளிய உரைகள். ஒலிபெயர்ப்பு தானாக உருவாக்கப்படுகிறது.",
            "The wording follows the archived edition. Explanations are original editorial readings, which may differ from other commentaries. Romanisation is generated automatically.",
          )}
        </p>
        <a href={editionPath} target="_blank" rel="noopener noreferrer">
          {t("மூலக் கோப்பும் முழு முகப்பும்", "Complete source and original header")}{" "}
          <ArrowUpRight aria-hidden="true" className="inline-block" size={15} />
        </a>
      </details>
    </section>
  );
}
