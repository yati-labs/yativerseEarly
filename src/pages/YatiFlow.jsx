import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Battery, Briefcase, Check, ChevronDown, CalendarDays, FileText, Hash, ListChecks, Mail, Mic, Minus, Plug, Send, ShieldCheck, Sparkles, Users, Workflow } from "lucide-react";
import SEO from "../components/SEO";
import WaitlistForm from "../components/WaitlistForm";
import WaitlistModal from "../components/WaitlistModal";
import ScrollPopup from "../components/ScrollPopup";
import FlowHeroMedia from "../components/FlowHeroMedia";
import ScrollReveal from "../components/flow/ScrollReveal";
import FeatureCarousel from "../components/flow/FeatureCarousel";
import { captureAttribution, initMetaPixel, track } from "../lib/tracking";
import { FLOW_SEO, FLOW_PATH, SITE, FLOW_FONT_HREF } from "../seo/yatiFlow";

// yAtI Flow campaign page (/yati-flow). One goal: early-access signup.
// Claims below come from the product docs and dashboard code. "Planned" items are labelled as planned.
const SOURCE = "flow-campaign";
const ev = (name, p = {}) => track(name, { campaign: "yati_flow", ...p }); // all thread_* events

const MODELS = [
  { id: "Thread One", tag: "Slim card", img: "/flow/thread-one.jpg", w: 225, h: 495, alt: "yAtI Flow Thread One slim card recorder", grams: 54, material: "Aluminum alloy", hl: ["87 × 56 mm, 5.9 mm thin", "54 g", "About 18 h recording"],
    d: "An ultra-slim aluminum card for your meeting table, pocket or bag, with a built-in magnet.", fit: "Choose Thread One if your best conversations happen across a desk or table." },
  { id: "Thread Max", tag: "Wearable capsule", img: "/flow/thread-max.jpg", w: 230, h: 405, alt: "yAtI Flow Thread Max wearable capsule recorder", grams: 23, material: "Aluminum alloy and ABS", hl: ["50.5 × 22 mm", "23 g", "21 h recording"],
    d: "A compact 23 g wearable capsule with a one-touch record button, for conversations on the move.", fit: "Choose Thread Max to capture conversations on the move." },
];
// Hardware specs from the manufacturer listings (LA519 = Thread One, LA367 = Thread Max).
// TODO: confirm against sample units; Thread One storage is listed as 8–128 GB options.
const SPEC_ROWS = [
  ["Form", "Slim card", "Wearable capsule"],
  ["Size", "87 × 56 × 5.9 mm (3.43 × 2.20 × 0.23 in)", "50.5 × 22 × 12.2 mm (1.99 × 0.87 × 0.48 in)"],
  ["Weight", "54 g (1.9 oz)", "23 g (0.81 oz)"],
  ["Material", "Aluminum alloy", "Aluminum alloy and ABS"],
  ["Recording time", "About 18 h", "21 h continuous"],
  ["Charging", "3 h (1 h with wireless charger)", "2 h"],
  ["Storage", "Up to 128 GB", "64 GB"],
  ["Controls", "Touch controls", "One-touch button and app"],
  ["Extras", "Built-in magnet, noise reduction", "Lightweight, all-day wear"],
  ["Operating temperature", "-5 to 40 °C", "-5 to 40 °C"],
];

const COMPARE_BASE = ["Records conversations", "Transcribes audio", "Creates summaries"];
const COMPARE_FLOW = [
  ["Records conversations"], ["Transcribes conversations"], ["Creates intelligent summaries"], ["Extracts action items"],
  ["Drafts emails for you to review"], ["Connects with Gmail, Calendar, Slack and HubSpot"],
  ["Helps with scheduling", "Free times suggested today; full scheduling planned"], ["Turns conversations into workflows", "Early access"],
];

const FLOW = [
  [Mic, "Conversation", "A meeting, a coffee, a hallway idea."], [Mic, "Recording", "Captured with Thread One or Thread Max."],
  [FileText, "Transcription", "A full transcript with audio playback."], [Sparkles, "AI insights", "A short summary of what mattered."],
  [ListChecks, "Action items", "Next steps you can edit."], [Send, "Your tools", "Email drafts you approve, plus Calendar, Slack and CRM context."],
];

const INTEG = [
  { n: "Gmail", I: Mail, tag: "In Founder OS", b: "Turn conversations into ready-to-review email drafts.", d: "Connect your Gmail. Approved drafts are sent from your account and replies are tracked." },
  { n: "Google Calendar", I: CalendarDays, tag: "In Founder OS", b: "Make follow-ups and meetings easier to schedule.", d: "Your assistant can suggest free times when drafting replies and see your meetings. Linking each recording to its meeting is part of early access." },
  { n: "Slack", I: Hash, tag: "In Founder OS", b: "Get drafts and deal alerts where you already work.", d: "A morning digest of drafts and replies, plus alerts for deals at risk, posted to your Slack. Sharing conversation insights is planned." },
  { n: "HubSpot", I: Users, tag: "Read-only today", b: "Ground follow-ups in your real deals and contacts.", d: "Your contacts and deals are read from your HubSpot. Saving notes and tasks back to HubSpot is planned for January 2027." },
];


const STEPS = [["Capture", "Record the conversation with Thread One or Thread Max."], ["Review", "Read the transcript, summary and action items."], ["Draft", "yAtI drafts the follow-up from what was said."], ["Approve", "You edit and approve. Nothing goes out without you."]];

const USES = [
  [Briefcase, "Professionals in meetings", "Leave with next steps, not a blank page."], [Sparkles, "Founders and entrepreneurs", "Keep every customer and investor conversation moving."],
  [Send, "Sales teams", "Follow up while the conversation is fresh."], [FileText, "Consultants", "Turn client calls into clear recaps."],
  [Users, "Business owners", "Spend less time on admin after the meeting."], [Workflow, "Anyone juggling follow-ups", "One place for what was said and what is next."],
];

const FAQ = [
  ["What is yAtI Flow?", "yAtI Flow is a family of AI conversation recorders, Thread One and Thread Max, that work with the yAtI app and Founder OS to record, transcribe and summarize conversations and prepare follow-ups."],
  ["Is it just an AI voice recorder?", "No. Beyond recording, transcription and summaries, it extracts action items and drafts emails for you to review. It connects with Gmail, Google Calendar, Slack and HubSpot, with each connection labelled by its current status."],
  ["Does it send emails on its own?", "No. yAtI drafts, you review and approve. Nothing is sent without your approval."],
  ["Which integrations work today?", "In Founder OS today: Gmail (approved drafts are sent from your account), Google Calendar, Slack (digests and alerts) and read-only HubSpot. Saving notes and tasks to HubSpot is planned for January 2027."],
  ["How is my data handled?", "Details on storage and deletion will be published before orders open. See our Privacy Policy for how we handle data today."],
  ["Can I record anyone?", "Rules on recording conversations vary by place. You are responsible for getting consent where it is required."], // legal review before ads
  ["What phones and computers does it work with?", "iPhone and Mac first. Android is planned after testing."],
  ["When can I order?", "We will email waitlist members first when orders open. Pricing is announced then."],
  ["Which model should I pick?", "Thread One is a slim card (87 × 56 mm, 54 g) for tables, pockets and bags. Thread Max is a compact wearable capsule (50.5 × 22 mm, 23 g). Both work with yAtI."],
  ["How long does the battery last?", "Thread One records for about 18 hours. Thread Max records for 21 hours continuously."],
];

// Light, editorial look: warm off-white base, near-black ink, oversized display type, big rounded cards and
// full-bleed color blocks. Fonts load only on this page (FLOW_FONT_HREF, also linked in the static head).
const C = { bg: "#f7f3f0", ink: "#21200b", stone: "#ededf1", yellow: "#ffd900", violet: "#d2c4ff", poppy: "#ef4e44" };
const PAGE_CSS = `
.yf { font-family: 'Inter', system-ui, sans-serif; background: ${C.bg}; color: ${C.ink}; }
.yf .dsp { font-family: 'Archivo', system-ui, sans-serif; font-stretch: 112%; letter-spacing: -0.035em; line-height: 0.95; }
.yf .t-display { font-size: clamp(3rem, 1.2rem + 7.25vw, 7.75rem); }
.yf .t-hero { font-size: clamp(2.75rem, 1.4rem + 4.2vw, 5.5rem); }
.yf .t-1 { font-size: clamp(2.75rem, 1.9rem + 4.2vw, 5.75rem); }
.yf .t-2 { font-size: clamp(2.25rem, 1.4rem + 3.2vw, 4rem); }
.yf .t-3 { font-size: clamp(1.75rem, 1.2rem + 2vw, 2.75rem); }
`;

// Example screens inside the feature carousel. Illustrative content, not real customer data.
const Screen = ({ children, dark }) => <div className={`flex h-full flex-col gap-3 p-6 text-[13px] ${dark ? "bg-[#21200b] text-[#f7f3f0]" : "bg-[#fbfbfb] text-[#21200b]"}`}>{children}</div>;
const Line = ({ w = "100%", o = 0.12 }) => <div className="h-2.5 rounded-full" style={{ width: w, background: `rgba(33,32,11,${o})` }} />;
const SLIDES = [
  { id: "capture", label: "Capture", Icon: Mic, description: "Record with a wearable capsule or a slim card. Never rely on memory.",
    render: () => (
      <Screen dark>
        <div className="flex items-center gap-2 self-start rounded-full bg-[#ef4e44] px-3 py-1 text-xs font-semibold"><span className="h-2 w-2 animate-pulse rounded-full bg-white" />Recording · 00:42:18</div>
        <div className="flex flex-1 items-center justify-center"><img src="/flow/thread-max.jpg" alt="" className="max-h-[220px] w-auto rounded-2xl" loading="lazy" /></div>
        <div className="flex items-end justify-center gap-1" aria-hidden="true">{[8, 14, 22, 12, 28, 18, 10, 24, 16, 8, 20, 12].map((h, i) => <span key={i} className="w-1.5 rounded-full bg-[#ffd900]" style={{ height: h }} />)}</div>
      </Screen>) },
  { id: "transcript", label: "Transcription", Icon: FileText, description: "A full transcript with audio playback. Words you can replay.",
    render: () => (
      <Screen>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Transcript · Example</p>
        {[["You", "So the pilot would start with the sales team?", "88%"], ["Client", "Yes, ten seats first, then we review in March.", "95%"], ["You", "Great. I will send the proposal by Friday.", "70%"], ["Client", "Perfect. Copy our ops lead on it.", "80%"]].map(([who, t], i) => (
          <div key={i} className="rounded-2xl bg-white p-3 shadow-sm"><p className="text-[11px] font-semibold opacity-70">{who}</p><p className="mt-0.5 leading-snug">{t}</p></div>
        ))}
        <div className="mt-auto flex items-center gap-3 rounded-full bg-[#ededf1] px-4 py-2"><span className="text-xs">▶</span><div className="h-1.5 flex-1 rounded-full bg-[#21200b]/15"><div className="h-full w-2/5 rounded-full bg-[#21200b]" /></div><span className="text-[11px] opacity-75">12:04</span></div>
      </Screen>) },
  { id: "summary", label: "AI summaries", Icon: Sparkles, description: "The point, in seconds. A short summary of what mattered.",
    render: () => (
      <Screen>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Summary · Example</p>
        <div className="rounded-2xl bg-[#d2c4ff] p-4"><p className="font-semibold">Pilot with the sales team</p><p className="mt-1 leading-snug opacity-80">Ten seats to start, review in March. Proposal due Friday, copy the ops lead.</p></div>
        <div className="space-y-2.5 rounded-2xl bg-white p-4 shadow-sm"><Line w="90%" /><Line w="75%" /><Line w="82%" /><Line w="40%" /></div>
        <div className="space-y-2.5 rounded-2xl bg-white p-4 shadow-sm"><Line w="70%" /><Line w="88%" /><Line w="55%" /></div>
      </Screen>) },
  { id: "actions", label: "Action items", Icon: ListChecks, description: "Next steps pulled from the conversation, editable before you act.",
    render: () => (
      <Screen>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Action items · Example</p>
        {[["Send pilot proposal", "Due Friday", true], ["Copy ops lead on the email", "With the proposal", true], ["Book March review", "Suggested", false], ["Share pricing for ten seats", "This week", false]].map(([t, d, done]) => (
          <div key={t} className="flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-sm">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${done ? "border-[#21200b] bg-[#21200b] text-white" : "border-[#21200b]/25"}`}>{done && <Check size={13} />}</span>
            <span><span className="block font-medium">{t}</span><span className="text-[11px] opacity-70">{d}</span></span>
          </div>
        ))}
      </Screen>) },
  { id: "drafts", label: "Email drafting", Icon: Mail, description: "Follow-ups drafted from what was said. You review, then send.",
    render: () => (
      <Screen>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Draft · Waiting for you</p>
        <div className="flex-1 rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-[11px] opacity-70">Subject</p><p className="font-semibold">Pilot proposal: ten seats for sales</p>
          <div className="mt-4 space-y-2.5"><Line w="95%" /><Line w="88%" /><Line w="92%" /><Line w="60%" /><div className="h-2" /><Line w="80%" /><Line w="45%" /></div>
        </div>
        <div className="flex gap-2"><span className="flex-1 rounded-full border border-[#21200b]/20 py-2.5 text-center font-medium">Edit</span><span className="flex-1 rounded-full bg-[#21200b] py-2.5 text-center font-medium text-[#f7f3f0]">Approve & send</span></div>
      </Screen>) },
  { id: "scheduling", label: "Scheduling", Icon: CalendarDays, tag: "Planned", description: "Calendar-aware drafts can suggest free times today. Full scheduling is planned.",
    render: () => (
      <Screen>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Suggested times · Example</p>
        {["Tue · 10:00", "Tue · 14:30", "Wed · 09:00"].map((t, i) => (
          <div key={t} className={`flex items-center justify-between rounded-2xl p-4 ${i === 0 ? "bg-[#ffd900]" : "bg-white shadow-sm"}`}><span className="font-semibold">{t}</span><span className="text-[11px] opacity-75">30 min · free</span></div>
        ))}
        <div className="mt-auto grid grid-cols-7 gap-1.5" aria-hidden="true">{Array.from({ length: 21 }).map((_, i) => <span key={i} className={`aspect-square rounded-md ${[3, 4, 9].includes(i) ? "bg-[#21200b]" : "bg-[#21200b]/10"}`} />)}</div>
      </Screen>) },
  { id: "tools", label: "Connected tools", Icon: Plug, description: "Works where you work: Gmail, Google Calendar, Slack and HubSpot.",
    render: () => (
      <Screen>
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Connections</p>
        <div className="grid flex-1 grid-cols-2 gap-3">
          {[[Mail, "Gmail", C.poppy], [CalendarDays, "Calendar", C.violet], [Hash, "Slack", C.yellow], [Users, "HubSpot", "#ff762c"]].map(([I, n, bg]) => (
            <div key={n} className="flex flex-col justify-between rounded-2xl p-4" style={{ background: bg }}><I size={22} aria-hidden="true" /><span className="font-semibold">{n}</span></div>
          ))}
        </div>
      </Screen>) },
];

// Hero still until the new loop video exists. TODO: check the display-strip pill and card proportions against a real unit.
const HERO_STILL = { src: "/flow/hero-desk.jpg", w: 1200, h: 1200, alt: "yAtI Flow Thread One recorder standing on a wooden desk beside a coffee cup and an open notebook" };

const BENEFITS = [
  [Battery, "Up to 21 h", "of recording on Thread Max. About 18 h on Thread One."],
  [ShieldCheck, "You approve", "every email. Nothing is sent without you."],
  [Plug, "4 tools", "Gmail, Google Calendar, Slack and HubSpot."],
];
const INTEG_TONE = [C.poppy, C.violet, C.yellow, "#ff762c"];

function R({ children, className = "", delay = 0, style }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className} style={style}>{children}</div>;
  return <motion.div className={className} style={style} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}
const Pill = ({ children, className = "" }) => <span className={`inline-flex items-center rounded-full bg-[#21200b]/[0.07] px-3 py-1 text-xs font-semibold ${className}`}>{children}</span>;
const btnDark = "inline-flex items-center justify-center gap-2 rounded-full bg-[#21200b] px-7 py-3.5 font-semibold text-[#f7f3f0] transition hover:bg-black";
const btnLine = "inline-flex items-center justify-center gap-2 rounded-full border border-[#21200b]/20 px-7 py-3.5 font-semibold transition hover:border-[#21200b]";
const eyebrow = "text-sm font-semibold tracking-tight opacity-75";
const wrapX = "mx-auto max-w-[1320px] px-4 md:px-8";

export default function YatiFlow() {
  const [model, setModel] = useState("Not sure yet");
  const [modal, setModal] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const [open, setOpen] = useState(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const viewed = useRef(false);

  const formEvents = { onStart: (where) => ev("thread_signup_start", { location: where }), onSuccess: (where, m) => ev("thread_signup_complete", { location: where, model: m }) };

  useEffect(() => {
    if (!document.getElementById("yf-fonts")) {
      const l = document.createElement("link"); l.id = "yf-fonts"; l.rel = "stylesheet"; l.href = FLOW_FONT_HREF; document.head.appendChild(l);
    }
    captureAttribution(); initMetaPixel();
    if (!viewed.current) { viewed.current = true; ev("thread_page_view"); track("campaign_view", { campaign: "yati_flow" }); }
    const ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "ld-yati-flow";
    ld.text = JSON.stringify({ "@context": "https://schema.org", "@graph": [
      ...MODELS.map((m) => ({ "@type": "Product", name: `yAtI Flow ${m.id}`, description: m.d, image: SITE + m.img, brand: { "@type": "Brand", name: "yAtI Flow" }, weight: { "@type": "QuantitativeValue", value: m.grams, unitCode: "GRM" }, material: m.material })),
      { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ] });
    document.head.appendChild(ld);
    const hit = new Set();
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h <= 0) return;
      const pct = (window.scrollY / h) * 100;
      [20, 50, 75, 90].forEach((t) => { if (pct >= t && !hit.has(t)) { hit.add(t); ev(`thread_scroll_${t}`); } });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const seen = new Set(); // sticky CTA shows once the hero form has scrolled away
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id))); setShowBar(seen.size === 0 && window.scrollY > 200); });
    ["hero-form", "final-form"].forEach((id) => { const el = document.getElementById(id); el && io.observe(el); });
    return () => { ld.remove(); window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setActive((a) => (a + 1) % FLOW.length), 1800);
    return () => clearInterval(t);
  }, [reduce]);

  function openModal(where) { ev("thread_hero_cta_click", { location: where }); track("modal_open", { trigger: where }); setModal(true); }
  function pick(id) { setModel(id); ev("thread_variant_select", { model: id }); track("model_interest", { model: id }); track("modal_open", { trigger: "model_card" }); setModal(true); }
  function toggle(n) { ev("thread_integration_click", { integration: n }); setOpen(open === n ? null : n); }

  return (
    <div className="yf min-h-screen pb-20 antialiased">
      <style>{PAGE_CSS}</style>
      <SEO raw title={FLOW_SEO.title} description={FLOW_SEO.description} image={FLOW_SEO.image} path={FLOW_PATH} />

      <header className="sticky top-0 z-30 px-3 pt-3">
        <div className="mx-auto flex h-14 md:h-16 max-w-[1320px] items-center justify-between rounded-full border border-[#21200b]/[0.06] bg-[#f7f3f0]/85 pl-3 pr-2 backdrop-blur-md">
          <Link to="/" aria-label="yAtIverse home"><img src="/logo.jpeg" alt="yAtIverse" width="44" height="44" className="h-10 w-10 md:h-11 md:w-11 rounded-full object-contain" /></Link>
          <nav aria-label="Page" className="hidden items-center gap-7 text-sm font-medium md:flex">
            <a href="#features" className="opacity-70 hover:opacity-100">Features</a>
            <a href="#models" className="opacity-70 hover:opacity-100">Models</a>
            <a href="#integrations" className="opacity-70 hover:opacity-100">Integrations</a>
            <a href="#faq" className="opacity-70 hover:opacity-100">FAQ</a>
          </nav>
          <button onClick={() => openModal("header")} className={`${btnDark} !px-5 !py-2.5 text-sm ${showBar ? "max-sm:invisible" : ""}`}>Get early access</button>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className={`${wrapX} grid items-center gap-10 pt-10 md:grid-cols-[1.05fr_1fr] md:gap-14 md:pt-20`}>
          <div>
            <R><p className={eyebrow}><span>yAtI</span> Flow + Founder OS</p></R>
            <R delay={0.05}><h1 className="dsp t-hero mt-4 font-bold">Your conversations. Put to work.</h1></R>
            <R delay={0.1}><p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75">Thread One and Thread Max record, transcribe and summarize your conversations, then help turn them into email drafts, follow-ups and action.</p></R>
            <R delay={0.15}>
              <div id="hero-form" className="mt-8 max-w-lg" onClickCapture={(e) => e.target.closest?.('button[type="submit"]') && ev("thread_hero_cta_click", { location: "hero" })}>
                <WaitlistForm tone="light" where="hero" source={SOURCE} cta="Get early access" model={model} {...formEvents} />
              </div>
              <a href="#features" onClick={() => ev("thread_demo_click")} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">Discover what it can do <ArrowRight size={15} aria-hidden="true" /></a>
              <p className="mt-3 text-xs opacity-75">Free to join. No purchase required. Works with iPhone and Mac. Android is planned.</p>
            </R>
          </div>
          <R delay={0.2}><FlowHeroMedia still={HERO_STILL} className="mx-auto aspect-square w-full max-w-[600px] overflow-hidden rounded-[2rem] bg-[#21200b] md:rounded-[3rem]" /></R>
        </section>

        {/* Featured duo */}
        <section className={`${wrapX} pt-6`}>
          <R className="grid items-center gap-8 overflow-hidden rounded-[2rem] p-6 md:gap-10 md:grid-cols-[1fr_1.1fr] md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
            <div>
              <Pill className="!bg-[#21200b]/10">Early access</Pill>
              <h2 className="dsp t-display mt-6 font-bold">Thread One. Thread Max.</h2>
              <p className="mt-6 max-w-md text-lg opacity-75">A slim card for the meeting table and a 23 g capsule for conversations on the move. Two form factors, one yAtI account.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#models" onClick={() => ev("thread_models_click", { location: "featured" })} className={btnDark}>Compare models <ArrowRight size={16} aria-hidden="true" /></a>
                <button onClick={() => openModal("featured")} className={`${btnLine} !border-[#21200b]/30`}>Get early access</button>
              </div>
            </div>
            <div className="flex items-end justify-center gap-5">
              {MODELS.map((m, i) => <img key={m.id} src={m.img} alt={m.alt} width={m.w} height={m.h} loading="lazy" className={`w-auto rounded-3xl shadow-2xl shadow-black/25 ${i === 0 ? "max-h-[340px] md:max-h-[420px]" : "max-h-[260px] md:max-h-[320px]"}`} />)}
            </div>
          </R>
        </section>

        {/* Statement */}
        <section className={`${wrapX} py-16 md:py-36`}>
          <ScrollReveal className="dsp t-2 mx-auto max-w-5xl text-center font-semibold !leading-[1.08]"
            text="yAtI Flow listens so you don't have to take notes. It captures the conversation, pulls out what mattered, and drafts the follow-up. You review, you approve, and nothing goes out without you." />
        </section>

        {/* Benefits */}
        <section className={wrapX}>
          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {BENEFITS.map(([I, big, small], i) => (
              <R key={big} delay={i * 0.06} className="flex items-start gap-4 rounded-[1.5rem] bg-white p-5 md:block md:rounded-[2rem] md:p-8">
                <I size={26} className="mt-1 shrink-0" aria-hidden="true" />
                <div><p className="dsp t-3 font-bold md:mt-10">{big}</p>
                <p className="mt-1 opacity-70 md:mt-2">{small}</p></div>
              </R>
            ))}
          </div>
        </section>

        {/* Feature carousel */}
        <section id="features" className={`${wrapX} scroll-mt-24 pt-16 md:pt-36`}>
          <R className="mb-8 md:mb-10 flex flex-wrap items-end justify-between gap-6">
            <h2 className="dsp t-1 max-w-[12ch] font-bold">Understand more. Do more.</h2>
            <p className="max-w-sm text-lg opacity-65">From the moment you hit record to the follow-up in their inbox.</p>
          </R>
          <FeatureCarousel items={SLIDES} accent={C.violet} onSelect={(id) => ev("thread_feature_select", { feature: id })} />
        </section>

        {/* Comparison */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R><p className={eyebrow}>The difference</p><h2 className="dsp t-1 mt-4 max-w-[16ch] font-bold">Not just another AI voice recorder.</h2></R>
          <div className="mt-8 md:mt-12 grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
            <R className="rounded-[2rem] bg-[#ededf1] p-8 md:p-10">
              <h3 className="text-lg font-semibold opacity-75">A typical AI recorder</h3>
              <ul className="mt-6 space-y-3.5 opacity-75">{COMPARE_BASE.map((c) => <li key={c} className="flex gap-3"><Minus size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{c}</li>)}</ul>
            </R>
            <R delay={0.06} className="rounded-[2rem] bg-white p-8 md:p-10">
              <h3 className="dsp text-3xl font-bold">yAtI Flow</h3>
              <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">{COMPARE_FLOW.map(([c, note]) => <li key={c} className="flex gap-3"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#21200b] text-[#f7f3f0]"><Check size={12} aria-hidden="true" /></span><span className="font-medium">{c}{note && <span className="block text-xs font-normal opacity-75">{note}</span>}</span></li>)}</ul>
            </R>
          </div>
        </section>

        {/* Journey */}
        <section id="journey" className="mt-16 bg-[#21200b] py-16 text-[#f7f3f0] md:mt-36 md:py-32">
          <div className={wrapX}>
            <R><p className="text-sm font-semibold opacity-75">From conversation to action</p><h2 className="dsp t-1 mt-4 font-bold">Say it once. Let it work.</h2></R>
            <ol className="mt-8 grid grid-cols-3 gap-2 md:mt-14 md:gap-3 lg:grid-cols-6">
              {FLOW.map(([I, t], i) => {
                const on = active === i && !reduce;
                return (
                  <li key={t} aria-current={on} className={`rounded-2xl p-3 transition duration-500 md:rounded-[1.5rem] md:p-5 ${on ? "bg-[#ffd900] text-[#21200b]" : "bg-white/[0.06]"}`}>
                    <span className="text-xs font-semibold opacity-75">0{i + 1}</span>
                    <I size={22} className="mt-3 md:mt-6" aria-hidden="true" /><p className="mt-2 text-sm font-semibold leading-tight md:mt-3 md:text-base">{t}</p>
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 min-h-[3.5rem] text-lg opacity-80 md:mt-8 md:min-h-[2rem] md:text-xl" aria-live="off">{FLOW[active][2]}</p>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 border-t border-white/10 pt-10 md:mt-20 md:grid-cols-4 md:gap-8 md:pt-12">
              {STEPS.map(([t, d], i) => (<div key={t}><span className="text-sm opacity-70">Step {i + 1}</span><h3 className="dsp mt-2 text-2xl font-bold md:text-3xl">{t}</h3><p className="mt-2 text-sm opacity-75 md:text-base">{d}</p></div>))}
            </div>
            <button onClick={() => openModal("how_it_works")} className="mt-10 md:mt-12 inline-flex items-center gap-2 rounded-full bg-[#f7f3f0] px-7 py-3.5 font-semibold text-[#21200b] transition hover:bg-white">Get early access <ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </section>

        {/* Integrations */}
        <section id="integrations" className={`${wrapX} scroll-mt-24 pt-16 md:pt-36`}>
          <R className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="dsp t-1 max-w-[12ch] font-bold">Works where you work.</h2>
            <p className="max-w-sm text-lg opacity-65">Each connection is labeled with where it stands today.</p>
          </R>
          <div className="mt-8 md:mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INTEG.map(({ n, I, tag, b, d }, i) => (
              <R key={n} delay={i * 0.05} className="flex flex-col rounded-[1.5rem] bg-white p-5 md:rounded-[2rem] md:p-6">
                <div className="flex items-center gap-4 md:block">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl md:h-14 md:w-14" style={{ background: INTEG_TONE[i] }}><I size={24} aria-hidden="true" /></span>
                  <div className="flex flex-wrap items-center gap-2 md:mt-8"><h3 className="text-xl font-semibold">{n}</h3><Pill>{tag}</Pill></div>
                </div>
                <p className="mt-2 opacity-70">{b}</p>
                {open === n && <p className="mt-4 border-t border-[#21200b]/10 pt-4 text-sm leading-relaxed opacity-70">{d}</p>}
                <button onClick={() => toggle(n)} aria-expanded={open === n} className="mt-auto flex min-h-[44px] items-center gap-1.5 pt-3 text-sm font-semibold md:pt-6">
                  {open === n ? "Less" : "Details"}<ChevronDown size={16} className={`transition-transform ${open === n ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              </R>
            ))}
          </div>
        </section>

        {/* Models */}
        <section id="models" className={`${wrapX} scroll-mt-24 pt-16 md:pt-36`}>
          <R><p className={eyebrow}>One family, two form factors</p><h2 className="dsp t-1 mt-4 font-bold">Choose how yAtI fits you.</h2></R>
          <div className="mt-8 md:mt-12 grid gap-4 md:grid-cols-2">
            {MODELS.map((m, i) => (
              <R key={m.id} delay={i * 0.06} className="flex flex-col overflow-hidden rounded-[2rem] bg-white md:rounded-[2.5rem]">
                <div className="flex h-64 items-center justify-center p-6 md:h-96 md:p-8" style={{ background: i === 0 ? C.violet : C.yellow }}>
                  <img src={m.img} alt={m.alt} width={m.w} height={m.h} loading="lazy" className="max-h-full w-auto rounded-2xl shadow-2xl shadow-black/20" />
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-8">
                  <Pill className="self-start">{m.tag}</Pill>
                  <h3 className="dsp mt-4 text-4xl font-bold">{m.id}</h3>
                  <p className="mt-3 opacity-75">{m.d}</p><p className="mt-2 text-sm opacity-70">{m.fit}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">{m.hl.map((h) => <li key={h} className="rounded-full border border-[#21200b]/15 px-3 py-1 text-xs">{h}</li>)}</ul>
                  <button onClick={() => pick(m.id)} className={`${btnDark} mt-8 self-start`}>I’m interested in {m.id}</button>
                </div>
              </R>
            ))}
          </div>
          <R className="mt-4 rounded-[1.5rem] bg-white p-5 sm:hidden">
            <p className="text-sm font-semibold">Specifications</p>
            <div className="mt-2 grid grid-cols-2 gap-x-4 border-b border-[#21200b]/10 pb-2 text-xs font-semibold opacity-75"><span>Thread One</span><span>Thread Max</span></div>
            <dl className="divide-y divide-[#21200b]/[0.07]">{SPEC_ROWS.map(([k, a, b]) => (
              <div key={k} className="py-3"><dt className="text-xs opacity-70">{k}</dt><dd className="mt-1 grid grid-cols-2 gap-x-4 text-sm"><span>{a}</span><span>{b}</span></dd></div>
            ))}</dl>
          </R>
          <R className="mt-4 hidden overflow-x-auto rounded-[2rem] bg-white sm:block">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">Thread One and Thread Max specifications</caption>
              <thead><tr className="border-b border-[#21200b]/10"><th scope="col" className="p-5 font-semibold opacity-70">Specification</th><th scope="col" className="p-5 font-semibold">Thread One</th><th scope="col" className="p-5 font-semibold">Thread Max</th></tr></thead>
              <tbody className="divide-y divide-[#21200b]/[0.07]">{SPEC_ROWS.map(([k, a, b]) => <tr key={k}><th scope="row" className="p-5 font-normal opacity-70">{k}</th><td className="p-5">{a}</td><td className="p-5">{b}</td></tr>)}</tbody>
            </table>
          </R>
        </section>

        {/* Uses */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R><h2 className="dsp t-1 max-w-[18ch] font-bold">Built for people who live in conversations.</h2></R>
          <div className="mt-8 md:mt-12 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {USES.map(([I, t, d], i) => (
              <R key={t} delay={(i % 3) * 0.05} className="flex items-start gap-4 rounded-[1.5rem] border border-[#21200b]/10 p-5 md:block md:rounded-[2rem] md:p-7">
                <I size={22} className="mt-0.5 shrink-0" aria-hidden="true" /><div><h3 className="text-lg font-semibold md:mt-8 md:text-xl">{t}</h3><p className="mt-1 opacity-70 md:mt-1.5">{d}</p></div>
              </R>
            ))}
          </div>
        </section>

        {/* Control */}
        <section className={`${wrapX} pt-16 md:pt-36`}>
          <R className="grid gap-8 rounded-[2rem] bg-[#21200b] p-6 text-[#f7f3f0] md:gap-10 md:grid-cols-2 md:items-end md:rounded-[3rem] md:p-16">
            <div><ShieldCheck size={32} aria-hidden="true" /><h2 className="dsp t-2 mt-8 font-bold">Nothing goes out without you.</h2></div>
            <div className="space-y-4 text-lg opacity-75">
              <p>yAtI drafts. You review, edit and approve. Approved emails are sent from your own account.</p>
              <p className="text-base">Details on storage and deletion will be published before orders open. Rules on recording vary by place, so get consent where it is required. <Link to="/privacy-policy" className="underline underline-offset-4">Privacy Policy</Link></p>
            </div>
          </R>
        </section>

        {/* FAQ */}
        <section id="faq" className={`${wrapX} scroll-mt-24 pt-16 md:pt-36`}>
          <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
            <R><h2 className="dsp t-1 font-bold">Questions, answered.</h2></R>
            <div className="divide-y divide-[#21200b]/10 border-y border-[#21200b]/10">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group py-5" onToggle={(e) => e.currentTarget.open && track("faq_open", { question: q })}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">{q}<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#21200b]/[0.07] transition-transform group-open:rotate-180"><ChevronDown size={16} aria-hidden="true" /></span></summary>
                  <p className="mt-3 max-w-2xl leading-relaxed opacity-70">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section id="join" className={`${wrapX} pt-16 md:pt-36`}>
          <div className="grid gap-8 rounded-[2rem] p-5 pt-8 md:grid-cols-2 md:items-center md:gap-10 md:rounded-[3rem] md:p-16" style={{ background: C.violet }}>
            <div><h2 className="dsp t-1 font-bold">Stop taking notes. Start getting things done.</h2><p className="mt-6 text-lg opacity-70">Free to join. No purchase required. We will email you when orders open.</p></div>
            <div id="final-form" className="rounded-[1.5rem] bg-[#f7f3f0] p-5 md:rounded-[1.75rem] md:p-7"><WaitlistForm tone="light" where="final" source={SOURCE} askPhone askConsent stacked cta="Get early access" model={model} onModelChange={setModel} {...formEvents} /></div>
          </div>
        </section>
      </main>

      <footer className={`${wrapX} pt-24`}>
        <p className="dsp select-none text-[clamp(4rem,18vw,16rem)] font-bold leading-none opacity-[0.07]" aria-hidden="true">yAtI Flow</p>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#21200b]/10 py-8 text-sm opacity-70">
          <span>© {new Date().getFullYear()} yAtIverse · Start Up Right!</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-5"><Link to="/privacy-policy" className="hover:opacity-100">Privacy Policy</Link><Link to="/cookie-policy" className="hover:opacity-100">Cookie Policy</Link><a href="mailto:support@yativerse.ai" className="hover:opacity-100">support@yativerse.ai</a></nav>
        </div>
      </footer>

      <div className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-3 transition-transform ${showBar ? "translate-y-0" : "translate-y-[120%]"}`} aria-hidden={!showBar}>
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 rounded-full border border-[#21200b]/[0.08] bg-[#f7f3f0]/90 py-2 pl-6 pr-2 backdrop-blur-md">
          <p className="hidden text-sm sm:block"><b>yAtI Flow</b> <span className="opacity-70">· Free to join</span></p>
          <button tabIndex={showBar ? 0 : -1} onClick={() => openModal("sticky_bar")} className={`${btnDark} w-full !py-2.5 sm:w-auto`}>Get early access</button>
        </div>
      </div>

      <ScrollPopup light source={SOURCE} blocked={modal} model={model} onModelChange={setModel} onEvent={ev} formEvents={formEvents} onOpenSignup={(w) => { track("modal_open", { trigger: w }); setModal(true); }} />
      <WaitlistModal light open={modal} onClose={() => setModal(false)} source={SOURCE} model={model} onModelChange={setModel} cta="Get early access" {...formEvents} />
    </div>
  );
}
