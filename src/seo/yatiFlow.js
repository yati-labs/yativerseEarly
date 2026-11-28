// Single source of truth for /yati-flow SEO. Used by the page and by scripts/route-heads.mjs.
export const SITE = "https://yativerse.ai";
export const FLOW_PATH = "/yati-flow";
// Display and body fonts for the /yati-flow page only. Linked in the page's static head (scripts/route-heads.mjs)
// so they start loading before React runs; the page also adds the link on client-side navigation.
export const FLOW_FONT_HREF = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112,500..800&family=Inter:wght@400..700&display=swap";
export const FLOW_SEO = {
  title: "yAtI Flow: Thread One & Thread Max | AI Conversation Assistant",
  description: "More than an AI voice recorder. Meet yAtI Flow Thread One and Thread Max: record, transcribe, summarize, draft emails and turn conversations into action.",
  image: `${SITE}/flow/og-yati-flow.jpg`,
  imageAlt: "yAtI Flow Thread One and Thread Max conversation recorders",
};
