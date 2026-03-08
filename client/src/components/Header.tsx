import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { Link } from "wouter";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Programlar", href: "/programlar" },
    { label: "Hakkımızda", href: "/hakkimizda" },
    { label: "Blog", href: "/blog" },
    { label: "SSS", href: "/sss" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="flex h-16 md:h-18 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer group">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105">
              <span className="text-primary-foreground font-bold text-base tracking-tight">TR</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-lg leading-tight tracking-tight">Diyet & Fitness</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground px-4"
                  data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="font-medium" data-testid="button-login-header">
                Giriş Yap
              </Button>
            </Link>
            <Link href="/register">
              <Button className="font-medium shadow-sm" data-testid="button-register-header">
                Ücretsiz Başla
              </Button>
            </Link>
          </div>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted/50 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
            aria-label="Menü"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-fade-in" data-testid="mobile-menu">
            <nav className="flex flex-col gap-1 mb-4">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-base font-medium text-muted-foreground hover:text-foreground"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid={`link-mobile-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>
            <div className="flex flex-col gap-2 pt-3 border-t border-border/50">
              <Link href="/login">
                <Button variant="outline" className="w-full font-medium" data-testid="button-login-mobile">
                  Giriş Yap
                </Button>
              </Link>
              <Link href="/register">
                <Button className="w-full font-medium" data-testid="button-register-mobile">
                  Ücretsiz Başla
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
