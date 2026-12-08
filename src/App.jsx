import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { REELS, TYPES, STORIES, LOGOS } from "./data.js";

const EASE = [0.22, 1, 0.36, 1];
const fmt = (n) => n.toLocaleString("en-US");
const avg = (a) => Math.round(a.reduce((s, r) => s + r.plays, 0) / a.length);
const GUEST = REELS.filter((r) => r.guest);
const SLIDE = REELS.filter((r) => !r.guest);
const TOP = [...REELS].sort((a, b) => b.plays - a.plays);
const MIN = TOP[TOP.length - 1].plays;
const MAX = TOP[0].plays;
const CASE_STORIES = 31; // case studies listed on buzzybooth.com/case-studies (sitemap, 8 Dec 2026)

function Reveal({ children, delay = 0, className = "", as = "div" }) {
  const C = motion[as];
  return (
    <C className={className} initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}>{children}</C>
  );
}

function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf, lenis;
    import("lenis").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.1 });
      const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    });
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);
}

function KineticWords({ text, delay = 0, className = "" }) {
  return text.split(" ").map((w, i) => (
    <motion.span key={i} className={"inline-block pr-[0.22em] " + className}
      initial={{ opacity: 0, y: "0.55em", filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.8, ease: EASE, delay: delay + i * 0.06 }}>{w}</motion.span>
  ));
}

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <img src="img/logo.svg" alt="BuzzyBooth" className="h-[26px] w-auto md:h-[30px]" />
        <nav className="hidden items-center gap-7 text-[15px] font-medium text-stone md:flex">
          <a href="#twenty" className="hover:text-ink">The last 20</a>
          <a href="#swap" className="hover:text-ink">Before / after</a>
          <a href="#room" className="hover:text-ink">Reel room</a>
          <a href="#plan" className="hover:text-ink">Plan</a>
        </nav>
        <a href="#room" className="rounded-full bg-blue px-4 py-2 text-[14px] font-semibold text-white transition hover:bg-blue2 md:px-5">Play the reels</a>
      </div>
    </header>
  );
}

/* ---------- the phone that plays a storyboard like a reel ---------- */
const DUR = 3200;
function Icon({ d }) {
  return <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}
function ReelPlayer({ story, hook, className = "", paused = false }) {
  const [i, setI] = useState(0);
  const n = story.frames.length;
  useEffect(() => { setI(0); }, [story.key, hook]);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), i === 0 ? DUR + 600 : DUR);
    return () => clearTimeout(t);
  }, [i, n, paused, story.key, hook]);
  const f = story.frames[i];
  const dur = (i === 0 ? DUR + 600 : DUR) / 1000;
  return (
    <div className={"phone mx-auto " + className}>
      <div className="phone-screen" style={{ aspectRatio: "9 / 16" }}>
        <AnimatePresence initial={false}>
          <motion.div key={story.key + i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
            {f.fit === "contain" && <img src={f.img} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-75" />}
            {f.video
              ? <video src={f.video} poster={f.img} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
              : <img src={f.img} alt="" className={"kb absolute inset-0 h-full w-full " + (f.fit === "contain" ? "object-contain p-6" : "object-cover")} />}
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55" />
        {/* progress */}
        <div className="absolute inset-x-3 top-3 flex gap-1">
          {story.frames.map((_, k) => (
            <div key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
              {k < i && <div className="h-full w-full bg-white" />}
              {k === i && <motion.div key={story.key + hook + i} className="h-full bg-white" initial={{ width: "0%" }} animate={{ width: paused ? "0%" : "100%" }} transition={{ duration: dur, ease: "linear" }} />}
            </div>
          ))}
        </div>
        <div className="absolute left-3 top-7 flex items-center gap-2 text-white">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white p-1"><img src="img/logo.svg" alt="" className="w-full" /></span>
          <span className="text-[12px] font-semibold">buzzybooth_marketing</span>
          <span className="text-[11px] text-white/70">· {story.venue}</span>
        </div>
        {/* text */}
        <AnimatePresence mode="wait">
          {i === 0 ? (
            <motion.p key={"h" + story.key + hook} className="hook-shadow absolute inset-x-5 top-[22%] text-center text-[clamp(1.35rem,2.1vw,1.7rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              <KineticWords text={story.hooks[hook]} />
            </motion.p>
          ) : f.text ? (
            <motion.p key={"t" + story.key + i} className="absolute inset-x-6 bottom-[20%] mx-auto w-fit max-w-[88%] rounded-lg bg-white px-3 py-1.5 text-center text-[15px] font-bold leading-snug text-ink shadow-lg"
              initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }}>
              {f.text}
            </motion.p>
          ) : null}
        </AnimatePresence>
        <div className="absolute bottom-16 right-3 flex flex-col items-center gap-4 text-white">
          <Icon d="M12 21s-7-4.4-9.3-8.6C1 9 3 5 6.6 5c2 0 3.3 1 5.4 3 2.1-2 3.4-3 5.4-3C21 5 23 9 21.3 12.4 19 16.6 12 21 12 21z" />
          <Icon d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.5-4.9A8 8 0 1 1 21 12z" />
          <Icon d="M22 3 11 14M22 3l-7 19-4-8-8-4 19-7z" />
        </div>
        <p className="absolute bottom-4 left-3 right-14 truncate text-[12px] text-white/90"><b>{story.venue}</b> · {story.place}</p>
        <button aria-label="Previous frame" className="absolute inset-y-0 left-0 w-1/3" onClick={() => setI((v) => (v - 1 + n) % n)} />
        <button aria-label="Next frame" className="absolute inset-y-0 right-0 w-2/3" onClick={() => setI((v) => (v + 1) % n)} />
      </div>
    </div>
  );
}

/* ---------- hero ---------- */
function Hero() {
  const [s, setS] = useState(0);
  const story = STORIES[s];
  useEffect(() => {
    const t = setTimeout(() => setS((v) => (v + 1) % 3), DUR * story.frames.length + 600);
    return () => clearTimeout(t);
  }, [s, story.frames.length]);
  return (
    <section className="hero-glow relative overflow-hidden">
      <div className="dots absolute inset-0 opacity-50 [mask-image:radial-gradient(70%_60%_at_70%_40%,#000,transparent)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 md:grid-cols-[1.15fr_.85fr] md:gap-16 md:px-8 md:pb-24 md:pt-16">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-blue/25 bg-white px-3 py-1.5 text-[13px] font-semibold text-blue">
            <span className="h-1.5 w-1.5 rounded-full bg-pink" /> A reel plan for @buzzybooth_marketing
          </motion.p>
          <h1 className="display mt-6 text-[clamp(2.6rem,6vw,5.4rem)]">
            <KineticWords text="Your guests are" delay={0.1} />
            <br className="hidden md:block" />
            <KineticWords text="the hook." delay={0.35} className="serif text-blue" />
          </h1>
          <Reveal delay={0.5} as="p" className="mt-6 max-w-[560px] text-[17px] leading-relaxed text-stone md:text-[18.5px]">
            Your two most-played reels put a real guest on screen. Most of the others open on a designed slide. Meanwhile your website holds {CASE_STORIES} customer stories with real numbers. I turned six of them into reels you can shoot this month.
          </Reveal>
          <Reveal delay={0.6} className="mt-8 flex flex-wrap gap-3">
            <a href="#room" className="rounded-full bg-blue px-6 py-3.5 text-[16px] font-semibold text-white shadow-[0_12px_30px_-10px_rgba(10,87,255,.7)] transition hover:-translate-y-0.5">Play all six reels</a>
            <a href="#twenty" className="rounded-full border-2 border-ink/15 bg-white px-6 py-3.5 text-[16px] font-semibold transition hover:border-ink/40">See the last 20</a>
          </Reveal>
          <Reveal delay={0.7} className="mt-10 grid max-w-[560px] grid-cols-3 gap-3">
            {[[`${avg(GUEST)}`, "avg plays when a guest fills the screen"], [`${avg(SLIDE)}`, "avg plays on a designed slide"], [`${CASE_STORIES}`, "customer stories on your site"]].map(([v, l]) => (
              <div key={l} className="rounded-2xl border border-line bg-white p-3.5 md:p-4">
                <p className="tabnum text-[26px] font-bold tracking-[-0.03em] md:text-[34px]">{v}</p>
                <p className="mt-1 text-[12px] leading-snug text-stone md:text-[13px]">{l}</p>
              </div>
            ))}
          </Reveal>
        </div>
        <motion.div initial={{ opacity: 0, y: 30, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.2 }} className="relative">
          <img src="img/booth.png" alt="" className="pointer-events-none absolute -left-14 bottom-16 hidden w-[110px] opacity-90 xl:block" />
          <ReelPlayer story={story} hook={0} className="w-[270px] md:w-[320px]" />
          <p className="mt-4 text-center text-[13px] text-stone">Storyboard preview, built from your own {story.venue} case study. Tap to skip.</p>
        </motion.div>
      </div>
    </section>
  );
}

function Logos() {
  const row = LOGOS.map((l) => `img/logos/${l}`);
  return (
    <section className="border-y border-line bg-white py-8 md:py-10">
      <p className="text-center text-[13px] font-semibold uppercase tracking-[0.14em] text-stone">Brands on your homepage. Each one has guests worth filming.</p>
      <div className="marquee-wrap mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="marquee flex w-max items-center gap-14 md:gap-20">
          {[...row, ...row, ...row, ...row].map((src, i) => <img key={i} src={src} alt="" loading="lazy" className="h-10 w-auto object-contain opacity-80 grayscale md:h-12" />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- the last 20 reels ---------- */
function Twenty() {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("new");
  const list = useMemo(() => {
    let l = REELS.filter((r) => filter === "all" || (filter === "guest" ? r.guest : !r.guest));
    if (sort === "plays") l = [...l].sort((a, b) => b.plays - a.plays);
    return l;
  }, [filter, sort]);
  const byType = Object.keys(TYPES).map((t) => ({ t, a: REELS.filter((r) => r.type === t) })).map((x) => ({ ...x, v: avg(x.a) })).sort((a, b) => b.v - a.v);
  const chip = (on) => "rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition " + (on ? "bg-ink text-white" : "bg-white text-stone ring-1 ring-line hover:text-ink");
  return (
    <section id="twenty" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="p" className="text-[13px] font-bold uppercase tracking-[0.14em] text-pink">What I found</Reveal>
        <Reveal as="h2" delay={0.05} className="h2 mt-3 max-w-4xl text-[clamp(2.1rem,4.6vw,3.8rem)]">Your two best reels both have <span className="serif text-blue">a guest on screen.</span></Reveal>
        <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-stone">
          These are the last {REELS.length} reels on @buzzybooth_marketing, with the plays Instagram shows. {GUEST.length} of them fill the screen with a real guest. They average {avg(GUEST)} plays. The other {SLIDE.length} open on a designed slide and average {avg(SLIDE)}. Since July there has been one new reel.
        </Reveal>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <button className={chip(filter === "all")} onClick={() => setFilter("all")}>All {REELS.length}</button>
              <button className={chip(filter === "guest")} onClick={() => setFilter("guest")}>Guest on screen · {GUEST.length}</button>
              <button className={chip(filter === "slide")} onClick={() => setFilter("slide")}>Designed slide · {SLIDE.length}</button>
              <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
              <button className={chip(sort === "new")} onClick={() => setSort("new")}>Newest</button>
              <button className={chip(sort === "plays")} onClick={() => setSort("plays")}>Most plays</button>
            </div>
            <LayoutGroup>
              <motion.div layout className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 md:gap-3">
                <AnimatePresence>
                  {list.map((r) => (
                    <motion.a layout key={r.id} href={`https://www.instagram.com/reel/${r.id}/`} target="_blank" rel="noreferrer"
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.45, ease: EASE }}
                      className={"group relative block overflow-hidden rounded-xl bg-white " + (r.guest ? "ring-[3px] ring-blue" : "ring-1 ring-line")} title={r.cap}>
                      <div className="aspect-[4/5] overflow-hidden bg-sand"><img src={`img/reels/${r.id}.webp`} alt={r.cap} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-6 text-white">
                        <p className="tabnum text-[15px] font-bold md:text-[17px]">▶ {r.plays}</p>
                        <p className="truncate text-[10.5px] text-white/80 md:text-[11.5px]">{TYPES[r.type]} · {r.date.replace(", 2026", "")}</p>
                      </div>
                    </motion.a>
                  ))}
                </AnimatePresence>
              </motion.div>
            </LayoutGroup>
          </div>
          <Reveal className="h-fit rounded-[24px] border border-line bg-white p-6">
            <p className="text-[15px] font-bold">Average plays by reel type</p>
            <div className="mt-5 space-y-3.5">
              {byType.map(({ t, a, v }) => (
                <div key={t}>
                  <div className="flex justify-between text-[13.5px]"><span>{TYPES[t]} <span className="text-stone">· {a.length}</span></span><span className="tabnum font-semibold">{v}</span></div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sand">
                    <motion.div className={"h-full rounded-full " + (a.every((r) => r.guest) ? "bg-blue" : "bg-ink/35")} initial={{ width: 0 }} whileInView={{ width: `${(v / MAX) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 border-t border-line pt-4 text-[13px] leading-relaxed text-stone">Plays range from {MIN} to {MAX}. Blue bars are the types where a guest fills the screen. Client spotlights, the posts that name your customers, get the fewest plays.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- before / after ---------- */
function Swap() {
  const [v, setV] = useState(26);
  const before = REELS.find((r) => r.id === "DWmmCwAAin2");
  const hurr = STORIES.find((s) => s.key === "hurricanes");
  return (
    <section id="swap" className="navy-bg scroll-mt-20 overflow-hidden py-20 text-white md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:grid-cols-2 md:px-8">
        <div>
          <Reveal as="p" className="text-[13px] font-bold uppercase tracking-[0.14em] text-pink">Same customer, two openings</Reveal>
          <Reveal as="h2" delay={0.05} className="h2 mt-3 text-[clamp(2.1rem,4.4vw,3.6rem)]">Hurricanes already has <span className="serif text-[#8fb0ff]">a better story</span> than its reel.</Reveal>
          <Reveal as="p" delay={0.1} className="mt-5 text-[16.5px] leading-relaxed text-white/75">
            Your April reel for Hurricanes opens on a designed “Effective SMS campaigns” slide and got {before.plays} plays. Your own case study says one offer to their guest list booked 160 reservations, and the manager called it “3x what I thought would happen.” Drag the handle to see that story as the first second of the reel.
          </Reveal>
          <Reveal delay={0.15} className="mt-8 grid grid-cols-2 gap-3 text-[14px]">
            <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/15"><p className="font-bold">Today</p><p className="mt-1 text-white/70">“{before.cap}”, designed slide, no face in the first second.</p></div>
            <div className="rounded-2xl bg-blue/30 p-4 ring-1 ring-blue"><p className="font-bold">Rewritten</p><p className="mt-1 text-white/80">A real guest, a surprise, and a number you can feel.</p></div>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="relative mx-auto w-[290px] md:w-[340px]">
          <div className="phone">
            <div className="phone-screen select-none" style={{ aspectRatio: "9 / 16" }}>
              <img src="img/hurr1.webp" alt="" className="absolute inset-0 h-full w-full object-cover" draggable="false" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/40" />
              <p className="hook-shadow absolute inset-x-5 top-[22%] text-center text-[26px] font-bold leading-[1.08] tracking-[-0.03em]">{hurr.hooks[0]}</p>
              <div className="absolute inset-0 bg-[#e9eef9]" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>
                <img src={`img/reels/${before.id}.webp`} alt="The April Hurricanes reel cover" className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2" draggable="false" />
              </div>
              <div className="pointer-events-none absolute inset-y-0" style={{ left: `${v}%` }}>
                <div className="absolute inset-y-0 -ml-px w-0.5 bg-white shadow" />
                <div className="absolute top-1/2 -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full bg-white text-ink shadow-lg">⇆</div>
              </div>
              <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold">Today · ▶ {before.plays}</span>
              <span className="absolute bottom-3 right-3 rounded-full bg-blue px-2.5 py-1 text-[11px] font-bold">Rewritten</span>
              <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-label="Compare the old and new opening" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- reel room ---------- */
function Room() {
  const [s, setS] = useState(0);
  const [hook, setHook] = useState(0);
  const story = STORIES[s];
  const pick = (k) => { setS(k); setHook(0); };
  return (
    <section id="room" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="p" className="text-[13px] font-bold uppercase tracking-[0.14em] text-pink">The reel room</Reveal>
        <Reveal as="h2" delay={0.05} className="h2 mt-3 max-w-4xl text-[clamp(2.1rem,4.6vw,3.8rem)]">Six reels, written from <span className="serif text-blue">your own customer stories.</span></Reveal>
        <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-stone">Pick a story, then swap the hook. Each one comes with five openings to test, a shot list, and the facts it stands on, all from your case-study pages and the guest photos in them.</Reveal>

        <div className="no-bar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {STORIES.map((st, k) => (
            <button key={st.key} onClick={() => pick(k)}
              className={"flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold transition " + (k === s ? "bg-ink text-white" : "bg-white text-stone ring-1 ring-line hover:text-ink")}>
              <span className="h-2 w-2 rounded-full" style={{ background: st.color }} />{st.venue}
            </button>
          ))}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[360px_1fr] lg:gap-12">
          <div className="lg:sticky lg:top-24">
            <ReelPlayer story={story} hook={hook} className="w-[280px] md:w-[340px]" />
            <div className="mt-4 flex justify-center gap-2">
              <button onClick={() => setHook((h) => (h + 1) % story.hooks.length)} className="rounded-full bg-blue px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-blue2">Swap the hook ↻</button>
              <a href={story.url} target="_blank" rel="noreferrer" className="rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold ring-1 ring-line hover:ring-ink/30">Case study ↗</a>
            </div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={story.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: EASE }}>
              <p className="text-[14px] font-semibold text-stone">{story.place}</p>
              <h3 className="mt-1 text-[clamp(1.7rem,3vw,2.4rem)] font-bold tracking-[-0.03em]">{story.venue}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {story.facts.map((f) => <span key={f} className="rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: story.color + "18", color: story.color === "#e9a20a" ? "#8a5d00" : story.color }}>{f}</span>)}
              </div>

              <p className="mt-8 text-[13px] font-bold uppercase tracking-[0.12em] text-stone">Five hooks to test</p>
              <div className="mt-3 space-y-2">
                {story.hooks.map((h, k) => (
                  <button key={h} onClick={() => setHook(k)}
                    className={"flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-[16px] font-semibold transition " + (k === hook ? "bg-ink text-white" : "bg-white ring-1 ring-line hover:ring-ink/30")}>
                    <span className={"grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] " + (k === hook ? "bg-white text-ink" : "bg-sand text-stone")}>{k + 1}</span>
                    {h}
                  </button>
                ))}
              </div>

              <p className="mt-8 text-[13px] font-bold uppercase tracking-[0.12em] text-stone">Shot list · 15 seconds</p>
              <ol className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {story.frames.map((f, k) => (
                  <li key={k} className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                    <img src={f.img} alt="" loading="lazy" className="h-[72px] w-[54px] shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold leading-snug">{k === 0 ? `“${story.hooks[hook]}”` : f.text}</p>
                      <p className="mt-1 text-[12.5px] leading-snug text-stone">{f.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Plan() {
  const steps = [
    ["Week 1", "Shoot the first three", "Brandy's, Hurricanes and Minus5, five hooks each. Ask each venue for a few seconds of real guest footage with permission. Post one every other day."],
    ["Week 2", "Guest first, every time", "Winner posts and client spotlights open on the guest, not the slide. The venue name and number move to second two. Same posts you already make, better first second."],
    ["Weeks 3–4", "Keep what works", "Compare plays and watch time against the last 20. Keep the hook styles that win, drop the rest, and turn the next case studies into reels with the winners."],
  ];
  return (
    <section id="plan" className="scroll-mt-20 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="h2" className="h2 max-w-3xl text-[clamp(2.1rem,4.6vw,3.6rem)]">What I’d do in my first month</Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map(([w, t, d], i) => (
            <Reveal key={w} delay={0.06 * i} className="rounded-[24px] bg-cream p-7 ring-1 ring-line">
              <p className="text-[13px] font-bold text-blue">{w}</p>
              <h3 className="mt-2 text-[21px] font-bold tracking-[-0.02em]">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-stone">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="px-5 py-20 md:px-8">
      <Reveal className="navy-bg relative mx-auto max-w-7xl overflow-hidden rounded-[32px] px-6 py-14 text-center text-white md:py-20">
        <div className="relative">
          <h2 className="h2 mx-auto max-w-3xl text-[clamp(2.2rem,5vw,4rem)]">Built by someone who wants to <span className="serif text-[#8fb0ff]">make these with you.</span></h2>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-white/75">I’m Dhruv Paleja. I’m applying for the Social Media Content Strategist & Storyteller role (remote, India), and I applied for your AI Video Creator role on 3 Dec. I write, shoot and edit my own content in CapCut and Canva, and I built Soul Yatri on word of mouth: 20,000+ astrology consultations since 2020. I can join immediately.</p>
          <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <a href="mailto:chindhru@gmail.com?subject=BuzzyBooth%20reels" className="flex-1 rounded-full bg-white py-4 text-[16px] font-semibold text-ink transition hover:-translate-y-0.5">Write to Dhruv</a>
            <a href="#room" className="flex-1 rounded-full border-2 border-white/30 py-4 text-[16px] font-semibold transition hover:border-white">Play the reels again</a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-white text-stone">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 text-[14px] md:flex-row md:items-center md:justify-between md:px-8">
        <img src="img/logo.svg" alt="BuzzyBooth" className="h-7 w-auto self-start" />
        <p className="max-w-xl">Plays from the @buzzybooth_marketing reels tab, 8 Dec 2026. Stories, photos, videos, logos and colours from buzzybooth.com and its case studies.</p>
      </div>
      <p className="border-t border-line py-4 text-center text-[12px]">Unsolicited concept by Dhruv Paleja · not BuzzyBooth's official site</p>
    </footer>
  );
}

export default function App() {
  useLenis();
  return (
    <>
      <div className="bg-blue py-1.5 text-center text-[12px] font-semibold text-white">Concept by Dhruv Paleja · not BuzzyBooth's official site</div>
      <Nav />
      <main>
        <Hero />
        <Logos />
        <Twenty />
        <Swap />
        <Room />
        <Plan />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
