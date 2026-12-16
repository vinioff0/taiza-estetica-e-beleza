import { motion, useReducedMotion } from "framer-motion";
import { unsplash } from "../lib/site";

const EASE = [0.16, 1, 0.3, 1];

/** Aparece ao rolar: sobe 20px e ganha opacidade. */
export function Reveal({ children, delay = 0, y = 20, as = "div", className, ...rest }) {
  const Comp = motion[as];
  const reduce = useReducedMotion();
  return (
    <Comp
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/**
 * Movimento-assinatura: a "pincelada de esmalte".
 * Uma pincelada rosé se pinta por baixo da palavra quando ela entra na tela.
 */
export function Brush({ children, color = "var(--color-nude)", delay = 0.25, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <span className={`relative inline-block whitespace-nowrap ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 300 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -left-[4%] bottom-[0.02em] -z-0 h-[0.48em] w-[108%] overflow-visible"
      >
        <motion.path
          d="M6 26 C 60 14, 120 30, 170 20 S 260 14, 294 22"
          fill="none"
          stroke={color}
          strokeWidth="22"
          strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 0.9 : 0.4 }}
          whileInView={{ pathLength: 1, opacity: 0.9 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: reduce ? 0 : 1.1, ease: EASE, delay: reduce ? 0 : delay }}
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/** Imagem do Unsplash com srcset + lazy loading. */
export function Photo({ id, alt, w = 800, h, sizes = "100vw", className = "", eager = false, ...rest }) {
  const { src, srcSet } = unsplash(id, { w, h });
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={w}
      height={h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchpriority={eager ? "high" : undefined}
      className={className}
      {...rest}
    />
  );
}

export function Stars({ className = "h-4 w-4" }) {
  return (
    <span className="inline-flex gap-0.5 text-gold" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={className} fill="currentColor">
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z" />
        </svg>
      ))}
    </span>
  );
}

export function GoldRule({ className = "" }) {
  return <div className={`hairline-gold ${className}`} aria-hidden="true" />;
}

export function WhatsIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0012.04 2zm0 18.15a8.2 8.2 0 01-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 1115.24-4.38 8.24 8.24 0 01-8.26 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29z" />
    </svg>
  );
}

export function InstaIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Logo({ light = false, className = "" }) {
  // Quando o logo chegar, troque o conteúdo abaixo por:
  // <img src="/logo.svg" alt="Taiza Estética & Beleza" className="h-10 w-auto" />
  return (
    <span className={`flex flex-col leading-none ${light ? "text-cream" : "text-ink"} ${className}`}>
      <span className="font-display text-[1.75rem] font-medium italic tracking-tight">Taiza</span>
      <span className={`mt-0.5 text-[0.6rem] font-medium uppercase tracking-[0.32em] ${light ? "text-nude" : "text-rose-deep"}`}>
        Estética &amp; Beleza
      </span>
    </span>
  );
}
