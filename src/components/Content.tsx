import {
  achievements,
  careers,
  certifications,
  education,
  profile as p,
  research as r,
  skillGroups,
  skillLevels,
  works,
  mdNote,
  type Work,
} from "../data/portfolio";
import { type Section } from "../core";

const creativeWorks = works.filter((w) =>
  w.tech.some((t) => ["Three.js", "DaVinci Resolve"].includes(t))
);
const chapters: Record<Section, string[]> = {
  projects: works.map((w) => w.title),
  creative: creativeWorks.map((w) => w.title),
  infra: skillGroups.map((g) => g.label),
  about: ["プロフィール", "連絡先", "学歴", "受賞・資格", "職歴"],
  research: ["研究の概要", "最新の進捗", "手法と検証", "今後の予定"],
};
export function ChapterMenu({ id }: { id: Section }) {
  return (
    <label className="chapter-menu">
      <span>目次</span>
      <select
        aria-label="項目へ移動"
        defaultValue=""
        onChange={(e) => {
          const select = e.currentTarget;
          const chapter = select.closest("aside")?.querySelectorAll<HTMLElement>("[data-chapter]")[
            Number(select.value)
          ];
          chapter?.scrollIntoView({ block: "start" });
          select.value = "";
        }}
      >
        <option disabled value="">
          {id === "projects" ? "作品を選ぶ" : id === "infra" ? "分野を選ぶ" : "項目を選ぶ"}（
          {chapters[id].length}）
        </option>
        {chapters[id].map((name, i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
const asset = (path: string) => import.meta.env.BASE_URL + path.slice(1);
function Tags({ items }: { items?: string[] }) {
  return (
    <div className="flex flex-wrap gap-1 my-3">
      {items?.map((t) => (
        <span className="tag" key={t}>
          {t}
        </span>
      ))}
    </div>
  );
}
function Points({ items }: { items?: string[] }) {
  return (
    <ul>
      {items?.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
function Project({ work: w }: { work: Work }) {
  return (
    <article data-chapter="">
      <div className="work-head">
        <h3>{w.title}</h3>
        <span>{w.status}</span>
      </div>
      <div className="meta">{[w.period, w.team].filter(Boolean).join(" · ")}</div>
      <p>{w.description}</p>
      <Tags items={w.tech} />
      {w.url && (
        <a href={w.url} target="_blank" rel="noreferrer">
          サイトを見る ↗
        </a>
      )}
      {w.repo && (
        <a href={w.repo} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      )}
      {w.shots?.map((s) => (
        <a key={s.src} href={asset(s.src)} target="_blank" rel="noreferrer">
          <img
            loading="lazy"
            className="rounded-lg my-3 max-h-72 object-contain object-left"
            {...s}
            src={asset(s.src)}
          />
        </a>
      ))}
      {w.highlights && (
        <details>
          <summary>実装の詳細</summary>
          <Points items={w.highlights} />
        </details>
      )}
    </article>
  );
}
function About() {
  return (
    <>
      <div data-chapter="" className="flex items-center gap-4 my-4">
        <img className="rounded-full w-20" src={asset(p.image)} alt={p.name} />
        <div>
          <small>{p.current}</small>
          <h3>
            {p.name} · {p.nameEn}
          </h3>
          {p.age} 歳 / {p.location}出身 / {p.title}
          <br />
          {p.tagline}
        </div>
      </div>
      <p>{p.description}</p>
      <p>
        {p.recommendation[0]}{" "}
        <a href={p.eureka} target="_blank" rel="noreferrer">
          {p.recommendation[1]}
        </a>{" "}
        {p.recommendation[2]}
      </p>
      <h4>「{p.motto}」</h4>
      <p>{p.aside}</p>
      <h3 data-chapter="">連絡先</h3>
      <p>{p.contact}</p>
      {p.links.map(([name, handle, url]) => (
        <a className="block" key={name} target="_blank" rel="noreferrer" href={url}>
          {name} / {handle} ↗
        </a>
      ))}
      <article data-chapter="">
        <h3>学歴</h3>
        {education.map((e) => (
          <p key={e.date}>
            <small>{e.date}</small>
            <br />
            {e.event}
          </p>
        ))}
      </article>
      <article data-chapter="">
        <h3>受賞 · {achievements.length} 回</h3>
        {achievements.map((a) => (
          <p key={a.year}>
            {a.year}　{a.title}
            <br />
            {a.project}
          </p>
        ))}
        <h3>資格</h3>
        <Points items={certifications} />
      </article>
      <article data-chapter="">
        <h3>職歴 · {careers.length} 社</h3>
        {careers.map((c) => (
          <details key={c.company}>
            <summary>
              {c.company}
              <br />
              <small>{c.period}</small>
            </summary>
            {c.roles.map((role) => (
              <div className="role" key={role.period}>
                <h4>{role.title}</h4>
                {[role.type, role.team, role.period].filter(Boolean).join(" / ")}
                <p>{role.summary}</p>
                {role.sections?.map((s, i) => (
                  <div key={i}>
                    <b>{s.heading}</b>
                    <Points items={s.items} />
                  </div>
                ))}
              </div>
            ))}
            <Tags items={c.tech} />
          </details>
        ))}
      </article>
    </>
  );
}
function Research() {
  const { step1: a, step2: b } = r;
  return (
    <>
      <small data-chapter="">
        {r.lab} / {r.status} · {r.updatedAt}
      </small>
      <h3>{r.title}</h3>
      <Tags items={r.tech} />
      <p>{r.background}</p>
      <Points items={r.flow.map((f) => f.label + " — " + f.text)} />
      <p>{r.flowNote}</p>
      <h3 data-chapter="">{r.latestHeading}</h3>
      <p>{r.latestSummary}</p>
      {r.metrics.map((m) => (
        <div className="metric" key={m.label}>
          <strong>{m.value}</strong>
          <div>
            <b>{m.label}</b>
            <br />
            {m.note}
          </div>
        </div>
      ))}
      {r.latest.map((l) => (
        <details key={l.label}>
          <summary>
            {l.label} / {l.title}
          </summary>
          <b>{l.value}</b> {l.valueNote}
          <Points items={l.items} />
        </details>
      ))}
      <h3 data-chapter="">手法と検証</h3>
      <details>
        <summary>独立型マルチエージェント DQN の設計</summary>
        {r.method.map((m) => (
          <p key={m.label}>
            <small>{m.label}</small> {m.title}
            <br />
            {m.text}
          </p>
        ))}
      </details>
      <details>
        <summary>
          {a.title} · {a.status}
        </summary>
        <Tags items={a.stages} />
        <h4>安定構造に着くまでのステップ数</h4>
        {a.race.map((t) => (
          <p key={t.label}>
            {t.label} / DQN {t.dqn} · MD 約 {t.md.toLocaleString()}
          </p>
        ))}
        {mdNote}
        <h4>理論値との比較</h4>
        {a.accuracy.map((i) => (
          <p key={i.label}>
            {i.label}
            <br />
            {i.value} / {i.ref} / {i.diff}
          </p>
        ))}
        <Points items={a.findings.map((f) => f.text)} />
      </details>
      <details>
        <summary>
          {b.title} · {b.status}
        </summary>
        <Points items={b.pipeline} />
        <b>
          {b.verification.value} {b.verification.label}
        </b>
        <p>{b.verification.note}</p>
        <h4>評価回数を抑える報酬設計</h4>
        <p>{b.problem}</p>
        <p>{b.reward}</p>
        <Points items={b.design} />
      </details>
      <h3 data-chapter="">今後の予定</h3>
      {r.roadmap.map((t) => (
        <p key={t.text}>
          <small>{t.month}</small> {t.text}
        </p>
      ))}
    </>
  );
}
export function Content({ id }: { id: Section }) {
  switch (id) {
    case "about":
      return <About />;
    case "research":
      return <Research />;
    case "infra":
      return (
        <>
          <details>
            <summary>習熟度の目安（5 段階）</summary>
            {skillLevels.map((l) => (
              <p key={l.level}>
                {l.level}　{l.label}
              </p>
            ))}
          </details>
          {skillGroups.map((g) => (
            <article data-chapter="" key={g.channel}>
              <small>{g.channel}</small>
              <h3>{g.label}</h3>
              {g.items.map((i) => (
                <div key={i.name} className="skill">
                  <b>{i.name}</b>
                  <span title={skillLevels.find((l) => l.level === i.level)?.label}>
                    {skillLevels.map((l) => (
                      <i key={l.level} data-filled={l.level <= i.level} />
                    ))}{" "}
                    {i.level} / 5
                  </span>
                  <div>{i.used}</div>
                </div>
              ))}
            </article>
          ))}
        </>
      );
    case "creative":
    case "projects":
      return (
        <>
          {(id === "projects" ? works : creativeWorks).map((w) => (
            <Project work={w} key={w.title} />
          ))}
        </>
      );
  }
}
