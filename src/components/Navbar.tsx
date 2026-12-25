"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Home, Menu, X, Plug } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Browse Homes" },
    { href: "/#nearby-masjids", label: "Nearby Masjids" },
    { href: "/#external-portals", label: "External Portals" },
    { href: "/sources", label: "Data Sources" },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand-link" id="nav-brand-link">
          <span className="brand-mark" aria-hidden="true">
            <Home size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-name">SakinahHomes</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${isActive ? "active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-actions">
          <Link href="/sources" className="btn btn-secondary btn-sm" id="nav-connect-api">
            <Plug size={15} />
            Connect API
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            id="mobile-menu-toggle"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <nav
        className={`mobile-nav ${menuOpen ? "open" : ""}`}
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/sources"
          className="btn btn-primary btn-sm"
          style={{ marginTop: 6, width: "fit-content" }}
          onClick={() => setMenuOpen(false)}
        >
          <Plug size={15} />
          Connect External API
        </Link>
      </nav>
    </header>
  );
}
