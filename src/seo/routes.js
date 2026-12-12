// Single source of truth for page titles and descriptions. Used by each page's <SEO /> and by
// scripts/route-heads.mjs, which bakes the same tags into dist/<route>/index.html for crawlers
// that do not run JavaScript.
export const SITE = "https://yativerse.ai";
export const DEFAULT_IMAGE = `${SITE}/og-image.png`;
export const fullTitle = (t) => (t.includes("yAtIverse") ? t : `${t} — yAtIverse`);

export const ROUTE_SEO = {
  "/spark-y": {
    title: "Spark-Y: your AI sales teammate | yAtIverse",
    description: "Spark-Y finds people who fit your business, writes a first email to each in your voice and sends it from your own Gmail once you approve.",
  },
  "/thread-one": {
    title: "Thread One: the slim AI conversation recorder | yAtIverse",
    description: "Thread One records, transcribes and summarizes your conversations, then lists the next steps. Slim card, 54 g. Free US shipping.",
  },
  "/thread-max": {
    title: "Thread Max: the wearable AI conversation recorder | yAtIverse",
    description: "Thread Max is a 23 g wearable recorder that transcribes, summarizes and lists action items from your conversations. Free US shipping.",
  },
  "/spark": {
    title: "Spark — Your AI Sales Teammate | yAtIverse",
    description: "Spark finds people who fit your business, writes a first email to each in your voice and sends it from your own Gmail once you approve. See how it works, step by step.",
  },
  "/yAtI": {
    title: "yAtI — Your Story",
    description: "yAtI is your story — the path you carve, the wilderness you walk, and the future only you can see.",
  },
  "/journey": {
    title: "The Journey — From Idea to a Connected Ecosystem",
    description: "Three steps. One connected ecosystem. Claim your yAtI, capture with yAtI Flow and grow your pipeline with Spark.",
  },
  "/community": {
    title: "Community — Build Together",
    description: "A community for founders, builders, and operators inside the yAtIverse ecosystem. Join the waitlist to hear when each community program opens.",
  },
  "/waitlist": {
    title: "Join the Waitlist — Early Access",
    description: "Join the yAtIverse waitlist for launch updates and early access to yAtI Flow and Spark. No purchase required.",
  },
  "/privacy-policy": {
    title: "Privacy Policy",
    description: "How yAtIverse collects, uses, stores and shares information from our website, waitlist, early-access sign-ups and Meta lead forms, and how to opt out or request deletion.",
  },
  "/delete-account": {
    title: "Delete your yAtIverse account",
    description: "How to delete your yAtIverse account in the app, on the website or by email, what is deleted, and how long you can restore it.",
  },
  "/app": {
    title: "Set up your Thread",
    description: "Download the yAtI app and pair your Thread in a few minutes.",
  },
  "/cookie-policy": {
    title: "Cookie Policy",
    description: "How yAtIverse uses cookies, local storage, Meta Pixel and Google Analytics, and how to control them.",
  },
  "/contact": {
    title: "Contact us",
    description: "Product info and sales: info@yativerse.ai. Support for existing customers: support@yativerse.ai.",
  },
  "/support": {
    title: "Support",
    description: "Help with your yAtIverse account, the app, your Thread device or billing. Email support@yativerse.ai.",
  },
  "/ai-providers": {
    title: "Our AI providers",
    description: "Who processes your data when you allow AI processing in yAtIverse: Mistral AI for transcripts, Anthropic for summaries and Spark.",
  },
  "/terms": {
    title: "Terms of Service",
    description: "The terms that apply when you order a Thread device, use the yAtIverse apps and dashboard, or subscribe to a Thread plan or Spark.",
    noindex: true,
  },
};
