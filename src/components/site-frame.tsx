import Link from "next/link";
import type { ReactNode } from "react";
import { tableUpdated } from "@/content/workshop";

type SiteFrameProps = {
  controls?: ReactNode;
  home?: boolean;
};

export function SiteHeader({ controls, home = false }: SiteFrameProps) {
  return (
    <header className="masthead">
      {home ? (
        <a className="wordmark" href="#" aria-label="Mirza home">
          Mirza<span>.</span>
        </a>
      ) : (
        <Link className="wordmark" href="/" aria-label="Mirza home">
          Mirza<span>.</span>
        </Link>
      )}
      <nav aria-label="Main">
        {home ? (
          <>
            <a href="#table">Table</a>
            <a href="#notebook">Notebook</a>
            <a href="#about">About</a>
          </>
        ) : (
          <>
            <Link href="/#table">Table</Link>
            <Link href="/#notebook">Notebook</Link>
            <Link href="/#about">About</Link>
          </>
        )}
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
