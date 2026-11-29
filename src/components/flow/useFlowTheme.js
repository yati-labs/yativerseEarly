import { useFlowFonts } from "./style";
import { useEffect } from "react";

// Turns on the yAtI Flow theme (cream page, ink text, Archivo + Inter) for the page that calls it,
// by adding `flow-ui` to <html> while it is mounted. Styles live in src/styles/globals.css.
export default function useFlowTheme() {
  useFlowFonts();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("flow-ui");
    const meta = document.querySelector('meta[name="theme-color"]');
    const prev = meta?.getAttribute("content");
    meta?.setAttribute("content", "#f7f3f0");
    return () => {
      root.classList.remove("flow-ui");
      if (meta && prev) meta.setAttribute("content", prev);
    };
  }, []);
}
