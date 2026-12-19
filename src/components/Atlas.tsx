"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  BookOpenText,
  Check,
  ChevronRight,
  Copy,
  Download,
  Headphones,
  Languages,
  Moon,
  Search,
  Sun,
  Sunset,
  X,
} from "lucide-react";
import {
  books,
  byId,
  category,
  featured,
  genres,
  inPeriod,
  periods,
  recommendations,
  recordings,
  search,
} from "../lib/library";
import { source, type Entry } from "../lib/schema";
import { Cover } from "./Cover";
import { restore, store } from "../lib/preferences";
import { findTitle, readerLink, titles } from "../lib/edition";
import dynamic from "next/dynamic";
const Directory = dynamic(() => import("./Directory"));
const Reader = dynamic(() => import("./Reader"));

const subscribe = (fn: () => void) => {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
};
const hash = () => location.hash.slice(1);
const initial = () => "";
function link(page: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v),
  ).toString();
  return "#" + page + (query ? "?" + query : "");
}
export default function Atlas() {
  const route = useSyncExternalStore(subscribe, hash, initial);
  const [page, query] = route.split("?");
  const params = new URLSearchParams(query);
  const [lang, setLang] = useState("ta"),
    [theme, setTheme] = useState("light"),
    [saved, setSaved] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [limit, setLimit] = useState(24);
  const [input, setInput] = useState("");
  const en = lang === "en";
  const t = (ta: string, eng: string) => (en ? eng : ta);
  const q = params.get("q") || "",
    era = params.get("era") || "",
    kind = params.get("genre") || "",
    format = params.get("format") || "";
  const active = byId.get(page);
  const inlineTitle = findTitle(page);
  const reading = titles.find((book) => page === "read/" + book.slug);
  const browse = page === "library" || page === "saved" || page === "timeline";
  const home = !page || page === "home";
  const matches = search(q);
  const results = matches.filter(
    (b) =>
      (page !== "saved" || saved.includes(b.id)) &&
      (!kind || category(b) === +kind) &&
      (!era || inPeriod(b, +era)) &&
      (!format ||
        (format === "inline"
          ? findTitle(b.id)
          : format === "audio"
            ? recordings[b.id]
            : format === "pdf"
              ? b.pdf.length
              : b.read.length)),
  );
  useEffect(() => {
    const init = () => {
      setLang(restore("lang") === "en" ? "en" : "ta");
      setTheme(restore("theme") || "light");
      setSaved(
        restore("saved")
          .split(",")
          .filter((id) => byId.has(id)),
      );
    };
    init();
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
  }, [theme, lang]);
  useEffect(() => {
    function sync() {
      setInput(q);
      setCopied(false);
      setLimit(24);
      document.title =
        (active?.title || reading?.ta || "இலக்கியம்") +
        " · Tamil Literature Atlas";
      if (!reading) window.scrollTo(0, 0);
    }
    sync();
  }, [route, active, q, reading]);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    store("saved", next.join(","));
  }
  function change(key: string, value: string) {
    const next = new URLSearchParams(query);
    next.set(key, value);
    window.location.assign(link(page, Object.fromEntries(next)));
  }
  function bookmark(b: Entry) {
    const on = saved.includes(b.id);
    return (
      <button
        className="icon star"
        aria-label={
          (on ? t("நீக்கு", "Unsave") : t("சேமி", "Save")) + " " + b.title
        }
        aria-pressed={on}
        onClick={() => toggle(b.id)}
      >
        <Bookmark size={20} fill={on ? "currentColor" : "none"} />
      </button>
    );
  }
  const themeNames = [
    t("வெளிச்சம்", "Light"),
    t("பழுப்பு", "Sepia"),
    t("இருள்", "Dark"),
  ];
  const themes = ["light", "sepia", "dark"],
    nextTheme = (themes.indexOf(theme) + 1) % 3;
  const nav = [
    ["home", t("முகப்பு", "Home")],
    ["library", t("நூலகம்", "Library")],
    ["timeline", t("காலவரிசை", "Timeline")],
    ["saved", t("சேமித்தவை", "Saved")],
  ];
  function searchForm() {
    const label = t("நூல், ஆசிரியர், வகை தேடுக", "Book, author or genre");
    return (
      <form
        className="searchbox"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          window.location.assign(
            link(browse ? page : "library", {
              q: input.trim(),
              era,
              genre: kind,
              format,
            }),
          );
        }}
      >
        <Search size={21} />
        <input
          aria-label={label}
          placeholder={label}
          maxLength={100}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        {input && (
          <button
            type="button"
            aria-label={t("அழி", "Clear")}
            onClick={() => {
              setInput("");
              if (q) change("q", "");
            }}
          >
            <X size={18} />
          </button>
        )}
        <button className="go" aria-label={t("தேடு", "Search")}>
          <ArrowRight size={22} />
        </button>
      </form>
    );
  }
  function list(rows: Entry[]) {
    return (
      <div className="list">
        {rows.map((b) => (
          <article key={b.id}>
            <a href={link(b.id, { from: route })}>
              <span className="index">PM {b.no}</span>
              <h3 lang="ta">{b.title}</h3>
              <p lang="ta">
                {b.author || t("ஆசிரியர் குறிப்பிடப்படவில்லை", "Author unlisted")}
              </p>
              <div className="tags">
                {findTitle(b.id) && (
                  <span className="local">
                    <BookOpenText />
                    {t("முழு நூல்", "Full text")}
                  </span>
                )}
                {!findTitle(b.id) && !!b.read.length && (
                  <span>
                    <BookOpen />
                    {t("வாசிக்க", "Read")}
                  </span>
                )}
                {!!b.pdf.length && (
                  <span>
                    <Download />
                    PDF
                  </span>
                )}
                {recordings[b.id] && (
                  <span>
                    <Headphones />
                    {t("கேட்க", "Audio")}
                  </span>
                )}
                {!b.read.length &&
                  !b.pdf.length &&
                  t("பட்டியல் மட்டும்", "Catalogue only")}
              </div>
            </a>
            {bookmark(b)}
          </article>
        ))}
      </div>
    );
  }
  const back = params.get("from") || "library";
  const heading = nav.find((n) => n[0] === page)?.[1];
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        {t("உள்ளடக்கம்", "Skip to content")}
      </a>
      <header>
        <div className="wrap bar">
          <a className="brand" href="#home">
            <BookOpenText size={32} strokeWidth={1.65} />
            இலக்கியம்
          </a>
          <nav>
            {nav.map(([key, name]) => (
              <a
                key={key}
                href={"#" + key}
                aria-current={(page || "home") === key ? "page" : undefined}
              >
                {name}
                {key === "saved" && saved.length > 0
                  ? " · " + saved.length
                  : ""}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              onClick={() => {
                const l = en ? "ta" : "en";
                setLang(l);
                store("lang", l);
              }}
            >
              <Languages size={18} />
              {t("English", "தமிழ்")}
            </button>
            <button
              className="icon"
              title={themeNames[nextTheme]}
              aria-label={themeNames[nextTheme]}
              onClick={() => {
                store("theme", themes[nextTheme]);
                setTheme(themes[nextTheme]);
              }}
            >
              {theme === "light" ? (
                <Sunset />
              ) : theme === "sepia" ? (
                <Moon />
              ) : (
                <Sun />
              )}
            </button>
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {home && (
          <>
            <section className="hero">
              <div className="wrap">
                <div className="intro">
                  <div className="eyebrow">
                    <span />{" "}
                    {t("தமிழ் இலக்கியக் களஞ்சியம்", "Tamil Literature Atlas")}
                  </div>
                  <h1>{t("தமிழை வாசிப்போம்", "Discover Tamil literature")}</h1>
                  <p>
                    {t(
                      "சங்கப் பாடல்கள் முதல் நவீனப் புதினங்கள் வரை",
                      "From Sangam poetry to modern novels",
                    )}
                  </p>
                  {searchForm()}
                  <div className="suggest">
                    {t("தேடிப் பாருங்கள்", "Try")}{" "}
                    {["திருக்குறள்", "கல்கி", "பாரதியார்"].map((v) => (
                      <a key={v} href={link("library", { q: v })}>
                        {v}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            <section className="wrap shelf">
              <div className="sectionhead">
                <h2>{t("நூல் தேர்வுகள்", "Featured works")}</h2>
                <a href="#library">
                  {t("அனைத்தும்", "View all")} <ArrowRight size={18} />
                </a>
              </div>
              <div className="covers">
                {featured.map((id, i) => {
                  const [ta, eng, writer, author] = recommendations[i];
                  return (
                    <a href={link(id, { from: "home" })} key={id}>
                      <Cover number={i} title={ta} author={writer} />
                      <h3>{t(ta, eng)}</h3>
                      <p>{t(writer, author)}</p>
                    </a>
                  );
                })}
              </div>
            </section>
            <a className="wrap directory-entry" href="#nationalized">
              <span>
                {t("நாட்டுடைமையாக்கப்பட்ட நூலாசிரியர்கள்", "Nationalized authors")}
              </span>{" "}
              <ArrowRight size={18} />
            </a>
            <section className="wrap shortworks">
              <div className="sectionhead">
                <h2>{t("ஔவையார் நூல்கள்", "Read Avvaiyar")}</h2>
                <a href="#library?format=inline">
                  {t("முழு நூல்கள்", "Full texts")} <ArrowRight size={18} />
                </a>
              </div>
              <div className="shortgrid">
                {titles.map((title) => (
                  <a key={title.id} href={readerLink(title)}>
                    <BookOpenText size={22} />
                    <div>
                      <h3>{t(title.ta, title.en)}</h3>
                      <small>
                        {title.count} {t("பாடல்கள்", "verses")}
                      </small>
                    </div>
                    <ChevronRight size={17} />
                  </a>
                ))}
              </div>
            </section>
            <section className="wrap collections">
              <div className="sectionhead">
                <h2>{t("வகை வாரியாக", "Explore by genre")}</h2>
                <a href="#timeline">
                  {t("காலவரிசை", "Timeline")} <ArrowRight size={18} />
                </a>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {genres.slice(0, 8).map(([ta, eng], i) => (
                  <a key={ta} href={link("library", { genre: String(i) })}>
                    {t(ta, eng)} <ChevronRight size={16} />
                  </a>
                ))}
              </div>
            </section>
          </>
        )}
        {browse && (
          <section className="wrap browser">
            <h1>{heading}</h1>
            {page === "library" && (
              <a href="#nationalized" className="back">
                {t("நாட்டுடைமை", "Nationalized authors")}{" "}
                <ArrowRight size={15} />
              </a>
            )}
            {page === "timeline" && (
              <>
                <p>
                  {t(
                    "தோராயமான காலப்பிரிவுகள். நூல் தேர்வுகள் மட்டும்.",
                    "Approximate periods for selected works. Dates are editorial guides.",
                  )}
                </p>
                <div className="context">
                  <a
                    href="https://www.tnarch.gov.in/keeladi"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t(
                      "கி.மு. 6ஆம் நூற்றாண்டு · கீழடி அகழாய்வு",
                      "6th century BCE · Keeladi excavations",
                    )}{" "}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="inline-block"
                      size={15}
                    />
                  </a>
                  <span>
                    {t(
                      "தொல்லியல் பின்னணி. நூல்களின் காலத்தைக் குறிப்பதில்லை.",
                      "Archaeological context only. Individual works require separate dating evidence.",
                    )}
                  </span>
                  <a href={link("library", { genre: "3" })}>
                    {t(
                      "பல காலங்களைச் சேர்ந்த சித்தர் இலக்கியம்",
                      "Across periods · Siddha literature",
                    )}{" "}
                    →
                  </a>
                </div>
                <div className="periods">
                  {periods.map(([ta, eng, date], i) => (
                    <button
                      key={ta}
                      aria-pressed={era === String(i)}
                      onClick={() =>
                        change("era", era === String(i) ? "" : String(i))
                      }
                    >
                      <small>{date}</small>
                      {t(ta, eng)}
                    </button>
                  ))}
                </div>
              </>
            )}
            {searchForm()}
            <div className="filters">
              {[
                [
                  t("எல்லா வகைகளும்", "All genres"),
                  "genre",
                  kind,
                  genres.map((g) => t(g[0], g[1])),
                ],
                [
                  t("எல்லாக் காலங்களும்", "All periods"),
                  "era",
                  era,
                  periods.map((p) => t(p[0], p[1])),
                ],
              ].map(([label, key, val, values]) => (
                <select
                  key={String(key)}
                  aria-label={String(label)}
                  value={String(val)}
                  onChange={(e) => change(String(key), e.target.value)}
                >
                  <option value="">{label}</option>
                  {(values as string[]).map((name, i) => (
                    <option value={i} key={name}>
                      {name}
                    </option>
                  ))}
                </select>
              ))}
              <select
                aria-label={t("வடிவம்", "Format")}
                value={format}
                onChange={(e) => change("format", e.target.value)}
              >
                <option value="">{t("எல்லா வடிவங்களும்", "All formats")}</option>
                <option value="inline">{t("இங்கே வாசிக்க", "Read here")}</option>
                <option value="read">{t("இணைய வாசிப்பு", "Read online")}</option>
                <option value="pdf">PDF</option>
                <option value="audio">{t("ஒலிநூல்", "Audiobooks")}</option>
              </select>
              {query && <a href={"#" + page}>{t("மீட்டமை", "Reset")}</a>}
            </div>
            <p className="count" aria-live="polite">
              {results.length.toLocaleString("en-GB")} {t("பதிவுகள்", "entries")}
              {q ? " · “" + q + "”" : ""}
            </p>
            {!results.length && (
              <p>
                {page === "saved" && !saved.length
                  ? t(
                      "பிடித்த நூல்களைச் சேமிக்க நூற்குறியை அழுத்தவும்.",
                      "Use the bookmark icon on a work to save it here.",
                    )
                  : t("வேறு தேடலை முயலுங்கள்.", "Try a different search.")}{" "}
                <a className="more" href="#library">
                  {t("நூலகம்", "Browse library")}
                </a>
              </p>
            )}
            {list(results.slice(0, limit))}
            {results.length > limit && (
              <button
                className="primary more"
                onClick={() => setLimit(limit + 24)}
              >
                {t("மேலும் காண்க", "Show more")}
              </button>
            )}
          </section>
        )}
        {active && (
          <section className="wrap detail">
            <a className="back" href={"#" + back}>
              <ArrowLeft size={18} />
              {t("திரும்பு", "Back")}
            </a>
            <div className="dossier">
              <aside>
                <Cover
                  number={
                    featured.includes(active.id)
                      ? featured.indexOf(active.id)
                      : Number.parseInt(active.id.slice(3, 5), 16)
                  }
                  title={
                    recommendations[featured.indexOf(active.id)]?.[0] ??
                    active.title.split(/\s[-/]/)[0].slice(0, 48)
                  }
                  author={active.author.slice(0, 30)}
                />
              </aside>
              <div className="min-w-0">
                <div className="sectionhead">
                  <span className="index">Project Madurai · {active.no}</span>
                  <div className="tools">
                    {bookmark(active)}
                    <button
                      className="icon"
                      aria-label={t("இணைப்பை நகலெடு", "Copy link")}
                      onClick={async () => {
                        const url =
                          location.href.split("#")[0] + "#" + active.id;
                        try {
                          await navigator.clipboard.writeText(url);
                          setCopied(true);
                        } catch {
                          window.prompt(t("இணைப்பு", "Link"), url);
                        }
                      }}
                    >
                      {copied ? <Check /> : <Copy />}
                    </button>
                  </div>
                </div>
                <h1 lang="ta">{active.title}</h1>
                <p className="author">
                  {active.author ? (
                    <a href={link("library", { q: active.author })}>
                      {active.author}
                    </a>
                  ) : (
                    t("ஆசிரியர் குறிப்பிடப்படவில்லை", "Author unlisted")
                  )}
                </p>
                <p>{active.genre}</p>
                <div className="actions">
                  {inlineTitle && (
                    <a href={readerLink(inlineTitle)} className="primary">
                      <BookOpenText />
                      {t("இங்கே வாசிக்க", "Read here")} · {inlineTitle.count}
                    </a>
                  )}
                  {(["read", "pdf"] as const).map(
                    (k) =>
                      active[k].length > 0 && (
                        <div key={k}>
                          {active[k].map((file, i) => (
                            <a
                              key={file}
                              className={
                                k === "read" && !inlineTitle
                                  ? "primary"
                                  : "secondary"
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              href={
                                "https://www.projectmadurai.org/pm_etexts/" +
                                (k === "read" ? "utf8/" : "pdf/") +
                                file
                              }
                              title={file}
                            >
                              {k === "read" ? <BookOpen /> : <Download />}
                              {k === "read"
                                ? inlineTitle
                                  ? "Project Madurai"
                                  : t("வாசிக்க", "Read online")
                                : t("PDF பதிவிறக்கம்", "Download PDF")}
                              {active[k].length > 1 ? " · " + (i + 1) : ""}
                              <ArrowUpRight />
                            </a>
                          ))}
                        </div>
                      ),
                  )}
                  {recordings[active.id] ? (
                    <a
                      className="secondary"
                      href={recordings[active.id]}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Headphones />
                      {t("தமிழில் கேட்க", "Listen in Tamil")} · LibriVox{" "}
                      <ArrowUpRight />
                    </a>
                  ) : (
                    <p>
                      {t(
                        "சரிபார்க்கப்பட்ட ஒலிப்பதிவு இன்னும் இல்லை.",
                        "No verified recording linked yet.",
                      )}
                    </p>
                  )}
                </div>
                {!active.read.length && !active.pdf.length && (
                  <p>
                    {t(
                      "மூலப் பட்டியலில் கோப்புகள் கிடைக்கவில்லை.",
                      "Files unavailable in the source catalogue.",
                    )}
                  </p>
                )}
                <p className="source">
                  {t("மூலப் பட்டியல்", "Catalogue source")} ·{" "}
                  <a href={source}>
                    Project Madurai{" "}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="inline-block"
                      size={15}
                    />
                  </a>
                </p>
              </div>
            </div>
          </section>
        )}
        {reading && (
          <Reader
            key={reading.slug}
            title={reading}
            en={en}
            requested={params.get("v")}
          />
        )}
        {page === "nationalized" && <Directory en={en} />}
        {page !== "nationalized" && !reading && !active && !home && !browse && (
          <section className="wrap browser">
            <h1>{t("பக்கம் கிடைக்கவில்லை", "Page unavailable")}</h1>
            <a href="#library">{t("நூலகம்", "Library")}</a>
          </section>
        )}
      </main>
      <footer>
        <div className="wrap">
          <span>
            {books.length.toLocaleString("en-GB")} {t("பதிவுகள்", "entries")} ·{" "}
            <a href={source}>
              Project Madurai{" "}
              <ArrowUpRight
                aria-hidden="true"
                className="inline-block"
                size={15}
              />
            </a>
          </span>
          <div className="flex gap-4">
            <a href="/tamil/licenses/NOTICE.txt">{t("உரிமங்கள்", "Licences")}</a>
            <a href="https://github.com/yesoreyeram/tamil">
              GitHub{" "}
              <ArrowUpRight
                aria-hidden="true"
                className="inline-block"
                size={15}
              />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
