import { useState } from "react";
const readings = [
  [
    "அறம் செய விரும்பு.",
    "aṟam ceya virumpu",
    "நல்ல செயல்களைச் செய்ய விருப்பம் கொள்.",
    "Be eager to do good.",
    "அறம் · நன்மை · virtue",
  ],
  [
    "ஆறுவது சினம்.",
    "āṟuvatu ciṉam",
    "கோபம் தணிய இடம் கொடு.",
    "Give anger time to cool.",
    "சினம் · கோபம் · anger",
  ],
  [
    "இயல்வது கரவேல்.",
    "iyalvatu karavēl",
    "உன்னால் முடிந்த உதவியை மறுக்காதே.",
    "Give the help you can.",
    "கரவேல் · மறைக்காதே · do not withhold",
  ],
  [
    "ஈவது விலக்கேல்.",
    "īvatu vilakkēl",
    "பிறர் கொடுப்பதைத் தடுக்காதே.",
    "Let others give freely.",
    "ஈவது · கொடுப்பது · giving",
  ],
];
export default function Reader({ en }: { en: boolean }) {
  const [size, setSize] = useState(24);
  return (
    <section className="reader">
      <div className="sectionhead">
        <h2>{en ? "First four maxims" : "முதல் நான்கு வரிகள்"}</h2>
        <div className="tools">
          <button disabled={size <= 18} onClick={() => setSize(size - 2)}>
            A−
          </button>
          <button disabled={size >= 36} onClick={() => setSize(size + 2)}>
            A+
          </button>
        </div>
      </div>
      {readings.map(([line, latin, meaning, english, word], i) => (
        <article key={line}>
          <div>
            <h3 style={{ fontSize: size }}>
              {i + 1}. {line}
            </h3>
            <p>{latin}</p>
          </div>
          <div>
            <p>{meaning}</p>
            <p>{english}</p>
            <details>
              <summary>{en ? "Glossary" : "சொற்பொருள்"}</summary>
              {word}
            </details>
          </div>
        </article>
      ))}
    </section>
  );
}
