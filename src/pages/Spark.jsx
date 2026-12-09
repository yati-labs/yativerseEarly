import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { FlowPage } from "../components/flow/SiteChrome";
import { C, R, Pill, btnDark, btnLine, eyebrow, wrapX } from "../components/flow/style";

// Spark (/spark): what Spark is and a step-by-step walkthrough. Screens are drawn illustrations with
// sample people and companies, not product screenshots. Prices match src/lib/catalog.js (SPARK, SPARK_SCALE).
const BUY = "/dashboard/plan";
const SALES = "mailto:support@yativerse.ai?subject=" + encodeURIComponent("Spark Scale quote");

const WHAT = [
  ["Finds who fits", "Searches business contacts by role, industry, company size and region, then ranks each person against who you sell to: Strong, Possible or Weak."],
  ["Writes in your voice", "Drafts a short first email for each person, using what you sell and why they fit. Three subject lines to choose from."],
  ["Waits for your yes", "Every email waits for your approval. Approved emails go from your own Gmail, so replies come straight back to you."],
];

const FIT = { Strong: "bg-[#ffd900]", Possible: "bg-[#d2c4ff]", Weak: "bg-[#ededf1]" };
const Fit = ({ v }) => <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${FIT[v]}`}>{v}</span>;
const Chip = ({ children, on }) => <span className={`rounded-full px-3 py-1 text-xs font-medium ${on ? "bg-[#21200b] text-[#f7f3f0]" : "bg-[#21200b]/[0.07]"}`}>{children}</span>;
const Ask = ({ children }) => <p className="ml-auto max-w-[85%] rounded-[1.25rem] rounded-br-md bg-[#21200b] px-4 py-3 text-sm text-[#f7f3f0]">{children}</p>;
const Person = ({ name, role, fit, why }) => (
  <div className="rounded-2xl bg-white p-3.5">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0"><p className="text-sm font-semibold">{name}</p><p className="truncate text-xs opacity-75">{role}</p></div>
      <Fit v={fit} />
    </div>
    {why && <p className="mt-2 text-xs leading-relaxed opacity-80">{why}</p>}
  </div>
);

// A phone-shaped frame for each step's illustration.
function Screen({ title, side, children, tone = C.stone }) {
  return (
    <div className="mx-auto w-full max-w-[360px] rounded-[2.5rem] bg-[#21200b] p-2.5 shadow-xl">
      <div className="flex min-h-[460px] flex-col gap-3 rounded-[2rem] p-4" style={{ background: tone }}>
        <div className="flex items-center justify-between pb-1">
          <p className="font-semibold">{title}</p>
          {side && <span className="text-xs font-medium opacity-75">{side}</span>}
        </div>
        {children}
      </div>
    </div>
  );
}

const STEPS = [
  {
    t: "Tell Spark who you sell to.",
    d: "Open Who you sell to and set the industries, company sizes and regions you want. Add the problems you solve. Paste your website and Spark writes the description of your company for you.",
    pts: ["Takes about two minutes, once.", "Change it any time: every search uses the latest version."],
    screen: (
      <Screen title="Who you sell to" side="Saved">
        {[["Industries", ["Logistics", "Supply chain", "Retail"]], ["Company size", ["11–50", "51–200", "201–500"]], ["Regions", ["Texas", "Florida"]]].map(([h, xs]) => (
          <div key={h} className="rounded-2xl bg-white p-3.5">
            <p className="text-xs font-semibold opacity-75">{h}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{xs.map((x, i) => <Chip key={x} on={i < 2}>{x}</Chip>)}</div>
          </div>
        ))}
        <div className="rounded-2xl bg-white p-3.5"><p className="text-xs font-semibold opacity-75">Problems you solve</p><p className="mt-1.5 text-sm">Late deliveries and manual dispatch planning</p></div>
        <p className="mt-auto rounded-full bg-[#ffd900] py-2.5 text-center text-sm font-semibold">Write it from my website</p>
      </Screen>
    ),
  },
  {
    t: "Ask in plain words.",
    d: "Say who you want, the way you would to a colleague. Spark turns it into a search, looks people up, and ranks every person against your profile. If nobody fits, it asks how to widen the search instead of guessing.",
    pts: ["“Find 10 founders of D2C brands in Austin”", "“Who else at Kargo Labs should I talk to?”", "“Show me my Strong contacts”"],
    screen: (
      <Screen title="Spark" side="New chat">
        <Ask>Find 10 heads of operations at logistics companies in Texas.</Ask>
        <div className="rounded-2xl bg-white p-3.5 text-sm">
          <p className="text-xs font-semibold opacity-75">What Spark is doing</p>
          <ul className="mt-2 space-y-1.5">
            {["Read who you sell to", "Searched 11–200 person logistics companies in Texas", "Looked up the 10 best matches"].map((x) => <li key={x} className="flex gap-2"><Check size={16} className="shrink-0" aria-hidden="true" />{x}</li>)}
            <li className="flex gap-2 opacity-75"><span className="w-4 shrink-0 text-center" aria-hidden="true">◌</span>Ranking each against your profile…</li>
          </ul>
        </div>
        <p className="rounded-2xl bg-white p-3.5 text-sm">Found 10 people. <b>4 Strong</b>, 5 Possible, 1 Weak. 8 have a work email; 2 don't yet.</p>
        <p className="mt-auto rounded-full bg-white px-4 py-2.5 text-sm opacity-75">Ask Spark…</p>
      </Screen>
    ),
  },
  {
    t: "See who fits, and why.",
    d: "Every person comes with a fit level and the reasons behind it: their role, their company's size and industry, and how close it is to the problems you solve. Saved people go to your contacts. Changed your mind? Undo puts it back.",
    pts: ["Strong: clearly matches who you sell to.", "Possible: worth a look; one thing is off.", "Weak: kept, never thrown away, in case your focus shifts."],
    screen: (
      <Screen title="Contacts" side="10 new">
        <div className="flex flex-wrap gap-1.5"><Chip on>All 10</Chip><Chip>Strong 4</Chip><Chip>Possible 5</Chip><Chip>Weak 1</Chip></div>
        <Person name="Emily Carter" role="Head of Ops · Northline Freight · 120 people" fit="Strong" why="Why: runs operations at a 120-person freight company in Houston: your industry, size and region, and the dispatch problem you solve." />
        <Person name="Michael Reyes" role="VP Operations · Kargo Labs · 60 people" fit="Strong" />
        <Person name="Sarah Collins" role="COO · Fleetwise · 340 people" fit="Possible" />
        <Person name="Daniel Brooks" role="Founder · ParcelPoint · 8 people" fit="Weak" />
      </Screen>
    ),
  },
  {
    t: "Spark writes the emails while you get on with your day.",
    d: "Say “write to the Strong ones”. Spark drafts a personal first email for each person in the background. Lock your phone or close the tab: it keeps going, and tells you when the drafts are ready. More than 10 at once? It checks with you first.",
    pts: ["Each email uses what you sell and why this person fits.", "Three subject lines to choose from."],
    screen: (
      <Screen title="Inbox" side="Writing drafts · 3 of 4">
        <div className="rounded-2xl bg-[#21200b] p-3.5 text-[#f7f3f0]"><p className="text-sm font-semibold">Drafts ready</p><p className="text-xs opacity-80">4 emails are waiting for your OK.</p></div>
        {[["Emily Carter", "Fewer late deliveries at Northline", "Ready"], ["Michael Reyes", "Dispatch planning at Kargo Labs", "Ready"], ["Sarah Collins", "Writing…", "Writing"]].map(([n, s, st]) => (
          <div key={n} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5">
            <div className="min-w-0"><p className="text-xs opacity-75">To {n}</p><p className="truncate text-sm font-semibold">{s}</p></div>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${st === "Ready" ? "bg-[#ffd900]" : "bg-[#ededf1]"}`}>{st}</span>
          </div>
        ))}
      </Screen>
    ),
  },
  {
    t: "Read it, change it, approve it.",
    d: "Open a draft, edit anything you like, and tap Approve. It's sent from your own Gmail, so it lands like any email you write. Skip the ones you don't want. Nothing is ever sent without your approval.",
    pts: ["Approve one at a time, from the app or the web.", "Sent from your address; it shows in your Gmail Sent folder."],
    screen: (
      <Screen title="Draft to Emily" side="1 of 4">
        <div className="rounded-2xl bg-white p-3.5">
          <p className="text-xs font-semibold opacity-75">Subject</p>
          <div className="mt-2 flex flex-col items-start gap-1.5"><Chip on>Fewer late deliveries at Northline</Chip><Chip>A quicker way to plan dispatch</Chip><Chip>Question about Northline's routes</Chip></div>
        </div>
        <div className="space-y-2 rounded-2xl bg-white p-3.5 text-sm leading-relaxed">
          <p>Hi Emily,</p>
          <p>Freight teams the size of Northline often lose hours a day planning dispatch by hand. Northwind plans it in minutes, so drivers leave on time.</p>
          <p>Worth a 15-minute call next week?</p>
        </div>
        <p className="mt-auto rounded-full bg-[#21200b] py-2.5 text-center text-sm font-semibold text-[#f7f3f0]">Approve and send</p>
        <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold"><p className="rounded-full bg-white py-2">Edit</p><p className="rounded-full bg-white py-2">Skip</p></div>
      </Screen>
    ),
  },
  {
    t: "Replies come back to you.",
    d: "Spark watches for replies to the emails you sent and shows them in your Inbox, with out-of-office messages kept out of the way. Ask Spark to draft a follow-up, or to prepare you for the call.",
    pts: ["“Did anyone reply?”", "“Draft a follow-up to people who opened but didn't reply”", "“Prep me for my 3pm with Michael”"],
    screen: (
      <Screen title="Inbox" side="Replies">
        <div className="rounded-2xl bg-white p-3.5"><div className="flex justify-between gap-3"><p className="text-sm font-semibold">Emily Carter replied</p><span className="rounded-full bg-[#ffd900] px-2.5 py-0.5 text-xs font-semibold">New</span></div><p className="mt-1 text-xs opacity-80">"Yes, Tuesday 11am works. Can you send…"</p></div>
        <Ask>Prep me for my call with Emily.</Ask>
        <div className="rounded-2xl bg-white p-3.5 text-sm leading-relaxed">
          <p className="text-xs font-semibold opacity-75">Tuesday 11:00 · Emily Carter, Northline Freight</p>
          <p className="mt-2">She asked for pricing for 3 depots. Northline: freight, 120 people, Houston. Your email was about dispatch planning; start from her question about depots.</p>
        </div>
      </Screen>
    ),
  },
];

const TOOLS = [
  ["Gmail", "Sends the emails you approve and finds the replies."],
  ["Google Calendar", "Knows your meetings, to prepare you for them."],
  ["HubSpot", "Spark has complete insights on your deals and contacts."],
  ["Slack", "Sends you alerts where you already work."],
];

const CONTROL = [
  "No email is sent until you approve it.",
  "Connections use Google's and HubSpot's own sign-in. Disconnect any of them in one tap.",
  "Your data isn't used to train AI models.",
  "Delete your account and data from the app or the web, any time.",
];

const BUSINESS = [
  "Your AI sales agent for prospecting and outreach",
  "Researches companies and contacts",
  "Drafts outreach you approve before it sends",
  "Spark stays up to date with your CRM platform",
  "250 credits a month per user, for searches, lookups and drafts",
  "1 to 5 users; add users as your team grows",
];

const FAQ = [
  ["Where do the contacts come from?", "From a licensed business-contact database, searched by role, company and region. Spark looks up only the best matches, so your credits go on people worth contacting."],
  ["Will Spark ever send an email on its own?", "No. Spark writes drafts. Every email waits for you to approve it, and is sent from your own Gmail."],
  ["Do I need a Thread to use Spark?", "No. Spark works on its own from the iPhone app and the web. With a Thread, Spark can also work from your recorded meetings."],
  ["What are credits?", "Spark Business includes 250 credits a month per user. Searches, contact lookups and the AI work behind each draft and answer use them. Your plan page shows what was used and what is left."],
];

const Ticks = ({ items }) => (
  <ul className="mt-6 space-y-2.5">
    {items.map((x) => <li key={x} className="flex gap-2.5"><Check size={20} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{x}</span></li>)}
  </ul>
);

export default function SparkPage() {
  return (
    <FlowPage path="/spark">
      {/* Hero */}
      <section className={`${wrapX} grid items-center gap-10 pt-12 md:grid-cols-2 md:gap-14 md:pt-24`}>
        <R>
          <p className={eyebrow}>Spark · Your AI sales teammate</p>
          <h1 className="dsp t-hero mt-5 font-bold">Find customers. Write to them. You say yes.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-75 md:text-xl">Spark finds people who fit your business, writes a first email to each one in your voice, and sends it from your own Gmail. Nothing goes out until you approve it.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={BUY} className={btnDark}>Get Spark <ArrowRight size={16} aria-hidden="true" /></Link>
            <a href="#how" className={btnLine}>See how it works</a>
          </div>
        </R>
        <R delay={0.1}>
          <Screen title="Spark" side="Working" tone={C.violet}>
            <Ask>Find 10 heads of operations at logistics companies in Texas.</Ask>
            <p className="text-xs font-medium opacity-75">Searching · ranking against who you sell to</p>
            <p className="rounded-2xl bg-white p-3.5 text-sm">Found 10. <b>4 Strong</b>, 5 Possible, 1 Weak. The strongest four are below.</p>
            <Person name="Emily Carter" role="Head of Ops · Northline Freight" fit="Strong" />
            <Person name="Michael Reyes" role="VP Operations · Kargo Labs" fit="Strong" />
            <p className="rounded-2xl bg-white p-3.5 text-sm">Shall I write a first email to the 4 Strong ones?</p>
          </Screen>
          <p className="mt-3 text-center text-xs opacity-75">Screens on this page show sample people and companies.</p>
        </R>
      </section>

      {/* What is Spark */}
      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R>
          <p className={eyebrow}>What is Spark</p>
          <h2 className="dsp t-1 mt-4 max-w-[16ch] font-bold">The part of sales you never get to.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed opacity-75">Founders lose hours finding the right people and writing to them one at a time. Spark does that groundwork in minutes, on your phone or the web. You keep the judgement: who to contact and what gets sent.</p>
        </R>
        <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-4">
          {WHAT.map(([t, d], i) => (
            <R key={t} delay={i * 0.05} className={`rounded-[1.5rem] p-6 md:rounded-[2rem] md:p-8 ${i === 2 ? "bg-[#21200b] text-[#f7f3f0]" : "bg-white"}`}>
              <h3 className="dsp t-4 font-bold">{t}</h3>
              <p className="mt-3 opacity-80">{d}</p>
            </R>
          ))}
        </div>
      </section>

      {/* Walkthrough */}
      <section id="how" className={`${wrapX} scroll-mt-24 pt-16 md:pt-36`}>
        <R className="flex flex-wrap items-end justify-between gap-6">
          <div><p className={eyebrow}>Walkthrough</p><h2 className="dsp t-1 mt-4 font-bold">Six steps, start to reply.</h2></div>
          <Pill className="!bg-[#ffd900]">About 10 minutes the first time</Pill>
        </R>
        <ol className="mt-10 space-y-16 md:mt-16 md:space-y-28">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
              <R className={i % 2 ? "md:order-2" : ""}>
                <p className="dsp text-6xl font-bold opacity-20 md:text-7xl">{i + 1}</p>
                <h3 className="dsp t-3 mt-3 font-bold">{s.t}</h3>
                <p className="mt-4 text-lg leading-relaxed opacity-75">{s.d}</p>
                <Ticks items={s.pts} />
              </R>
              <R delay={0.08}>{s.screen}</R>
            </li>
          ))}
        </ol>
      </section>

      {/* With a Thread */}
      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid items-center gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
          <div>
            <p className="text-sm font-semibold">With a Thread</p>
            <h2 className="dsp t-1 mt-4 font-bold">Your conversations become next steps.</h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed">Record a meeting on your Thread. Its notes arrive on your phone, and Spark can draft the follow-up email from them: what was agreed, who owns what, and the date you promised.</p>
            <Ticks items={["“Draft the follow-up from my 10am meeting”", "“What did I promise Kargo Labs last week?”"]} />
            <Link to="/yati-flow" className={`${btnDark} mt-8`}>See Thread <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>

      {/* Integrations */}
      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>Works with your tools</p><h2 className="dsp t-1 mt-4 font-bold">Connect once, in two taps.</h2></R>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 md:gap-4 lg:grid-cols-4">
          {TOOLS.map(([t, d], i) => (
            <R key={t} delay={i * 0.04} className="rounded-[1.5rem] bg-white p-6 md:rounded-[2rem] md:p-8">
              <h3 className="text-xl font-semibold">{t}</h3>
              <p className="mt-2 opacity-75">{d}</p>
            </R>
          ))}
        </div>
      </section>

      {/* Control */}
      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] bg-[#21200b] p-6 text-[#f7f3f0] md:grid-cols-2 md:gap-12 md:rounded-[3rem] md:p-16">
          <div><p className="text-sm font-semibold opacity-80">You stay in control</p><h2 className="dsp t-1 mt-4 font-bold">Nothing happens behind your back.</h2></div>
          <Ticks items={CONTROL} />
        </R>
      </section>

      {/* Pricing */}
      <section id="pricing" className={`${wrapX} scroll-mt-24 pt-16 md:pt-36`}>
        <R><p className={eyebrow}>Pricing</p><h2 className="dsp t-1 mt-4 font-bold">Two ways to get Spark.</h2></R>
        <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-4">
          <R className="flex flex-col rounded-[2rem] p-6 md:rounded-[2.5rem] md:p-10" style={{ background: C.violet }}>
            <h3 className="dsp t-3 font-bold">Spark Business</h3>
            <p className="mt-4"><span className="dsp text-5xl font-bold">$249</span> <span className="opacity-75">/mo per user</span></p>
            <Ticks items={BUSINESS} />
            <Link to={BUY} className={`${btnDark} mt-8 self-start`}>Add Spark <ArrowRight size={16} aria-hidden="true" /></Link>
          </R>
          <R delay={0.05} className="flex flex-col rounded-[2rem] bg-white p-6 md:rounded-[2.5rem] md:p-10">
            <h3 className="dsp t-3 font-bold">Spark Scale</h3>
            <p className="dsp mt-4 text-3xl font-bold">Tailored to you</p>
            <p className="mt-6 text-lg opacity-75">Tailored CRM, revenue and operational workflows for teams of 6 or more. Contact sales for a scoped quote.</p>
            <a href={SALES} className={`${btnLine} mt-8 self-start`}>Contact sales</a>
          </R>
        </div>
        <p className="mt-4 text-sm opacity-75">Prices in USD before tax. Recording meetings needs a Thread device and a Thread plan.</p>
      </section>

      {/* FAQ */}
      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R><p className={eyebrow}>Questions</p><h2 className="dsp t-1 mt-4 font-bold">Good to know.</h2></R>
        <div className="mt-8 grid gap-3 md:mt-12 md:grid-cols-2 md:gap-4">
          {FAQ.map(([q, a], i) => (
            <R key={q} delay={i * 0.04} className="rounded-[1.5rem] border border-[#21200b]/10 p-6 md:rounded-[2rem] md:p-8">
              <h3 className="text-xl font-semibold">{q}</h3>
              <p className="mt-2 opacity-75">{a}</p>
            </R>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className={`${wrapX} pt-16 md:pt-36`}>
        <R className="grid gap-8 rounded-[2rem] p-6 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[3rem] md:p-16" style={{ background: C.yellow }}>
          <h2 className="dsp t-1 font-bold">Your next customer is one question away.</h2>
          <div>
            <p className="text-lg">Tell Spark who you sell to, ask for ten people, and approve your first emails today.</p>
            <Link to={BUY} className={`${btnDark} mt-6`}>Get Spark <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </R>
      </section>
    </FlowPage>
  );
}
