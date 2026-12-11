import type { ReactNode } from "react";
import { tableUpdated } from "@/content/workshop";

type SiteFrameProps = {
  controls?: ReactNode;
  home?: boolean;
};

export function SiteHeader({ controls, home = false }: SiteFrameProps) {
  const base = home ? "" : "/";

  return (
    <header className="masthead">
      <a className="wordmark" href={home ? "#" : "/"} aria-label="Mirza home">
        Mirza<span>.</span>
      </a>
      <nav aria-label="Main">
        <a href={`${base}#table`}>Table</a>
        <a href={`${base}#notebook`}>Notebook</a>
        <a href={`${base}#about`}>About</a>
      </nav>
      {controls}
    </header>
  );
}

export function SiteFooter({ controls, home = false }: SiteFrameProps) {
  return (
    <footer className="site-footer">
      <div className="footer-meta">
        <span className="footer-wordmark">Mirza<span>.</span></span>
        <p>Still rearranging · Last rearranged {tableUpdated}.</p>
      </div>
      <div className="footer-end">
        {controls}
        <a className="footer-top-link" href={home ? "#main-content" : "#article-title"}>
          Back to the top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
