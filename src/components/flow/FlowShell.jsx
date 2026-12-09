import { FLOW_CSS, useFlowFonts } from "./style";
import { SiteHeader, SiteFooter } from "./SiteChrome";

// Page frame in the yAtI Flow look: cream page, ink text, the site header and footer.
// Use it for pages that are not built from FlowPage (for example ones that need their own <SEO />).
export default function FlowShell({ cta, children }) {
  useFlowFonts();
  return (
    <div className="yf min-h-screen antialiased">
      <style>{FLOW_CSS}</style>
      <SiteHeader cta={cta} />
      {children}
      <SiteFooter />
    </div>
  );
}
