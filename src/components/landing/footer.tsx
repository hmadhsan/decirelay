import Link from "next/link";

const footerLinks = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#features" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Blockers", href: "/blockers" },
      { label: "Decisions", href: "/decisions" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-light bg-cream-50">
      <div className="max-w-[1386px] mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[3px] bg-dark flex items-center justify-center text-white font-bold text-xs font-feature-lig">
              D
            </div>
            <span className="font-semibold text-ink tracking-tight text-[20px] leading-[1.2] tracking-[-0.2px]">DeciRelay</span>
          </div>
          <p className="text-sm text-ink-52 max-w-xs">
            Give teams their working time back. Replace unnecessary meetings with AI-managed async workflows.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="text-xs font-semibold text-ink uppercase tracking-wider mb-4 font-feature-lig">
                {group.title}
              </h4>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-light pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-ink-52">
          <p>© {new Date().getFullYear()} DeciRelay. All rights reserved.</p>
          <div className="flex items-center gap-6 mt-4 md:mt-0">
            <Link href="#" className="hover:text-ink transition-colors font-feature-lig">Privacy</Link>
            <Link href="#" className="hover:text-ink transition-colors font-feature-lig">Terms</Link>
            <Link href="#" className="hover:text-ink transition-colors font-feature-lig">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
