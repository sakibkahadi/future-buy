"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { SignOutButton } from "@/components/SignOutButton";
import { PrimaryButton } from "@/components/ui/primary-button";
import styles from "@/components/AppNavigation.module.css";

interface NavigationLink {
  href: string;
  label: string;
}

export function AppNavigation({
  brand,
  brandHref,
  links,
}: {
  brand: string;
  brandHref: string;
  links: NavigationLink[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header>
      <div className={styles.mobileHeader}>
        <div className={styles.brandAndMenu}>
          <PrimaryButton
            type="button"
            size="icon"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="app-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </PrimaryButton>
          <Link className="brand" href={brandHref}>
            {brand}
          </Link>
        </div>
        <SignOutButton />
      </div>

      <Link className={`brand ${styles.desktopBrand}`} href={brandHref}>
        {brand}
      </Link>
      <nav className={styles.desktopNav} aria-label="Main navigation">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
        <SignOutButton />
      </nav>

      <div
        id="app-mobile-menu"
        className={`${styles.mobileMenu} ${menuOpen ? styles.menuOpen : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className={styles.menuHeader}>
          <Link className="brand" href={brandHref} onClick={() => setMenuOpen(false)}>
            {brand}
          </Link>
          <PrimaryButton
            type="button"
            size="icon"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X className="size-4" aria-hidden="true" />
          </PrimaryButton>
        </div>
        <nav className={styles.menuLinks} aria-label="Mobile navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
