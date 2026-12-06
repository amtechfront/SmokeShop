export function SocialLinks() {
  const links = [
    { label: "Instagram", href: "https://instagram.com/smokeshop", color: "#d7352b" },
    { label: "X", href: "https://x.com/smokeshop", color: "#17110b" },
    { label: "Facebook", href: "https://facebook.com/smokeshop", color: "#2f9e4f" },
    { label: "TikTok", href: "https://tiktok.com/@smokeshop", color: "#f2b705" },
  ];

  return (
    <section id="redes-sociais" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 border-t-[4px] border-ink">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-10">
        <div className="text-center sm:text-left">
          <h2 className="text-3xl font-extrabold text-ink mb-4">Siga a Smoke & Shop</h2>
          <p className="text-lg text-ink-muted">Acompanhe lançamentos, promoções e bastidores da loja.</p>
        </div>
        <div className="flex flex-wrap justify-center sm:justify-start gap-4">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-5 py-3 rounded border-2 border-ink bg-paper text-ink font-bold text-base transition-transform duration-100 hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--ink)] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--ink)]"
              style={{ borderColor: link.color }}
            >
              <span className={`text-${link.color === "#d7352b" ? "terra-800" : link.color === "#17110b" ? "ink" : link.color === "#2f9e4f" ? "folha-700" : "sun-700"} font-extrabold`}>
                {link.label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
