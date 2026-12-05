import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '/#top' },
    { label: 'Features', href: '/#features' },
    { label: 'Solutions', href: '/#solutions' },
    { label: 'Security', href: '/#security' },
    { label: 'Pricing', href: '/#pricing' },
    { label: 'Documentation', href: '/#faq' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="hover:text-foreground transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link to="/login">Login</Link>
            </Button>
            <Button variant="gradient" size="sm" asChild>
              <Link to="/register">Get Started</Link>
            </Button>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-card px-4 py-4 space-y-3">
            <div className="grid gap-2">
              {navLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="flex gap-2 pt-2 border-t border-border">
              <Button variant="outline" className="flex-1" asChild>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button variant="gradient" className="flex-1" asChild>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  Get Started
                </Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <BrandLogo />
              <p className="text-xs leading-relaxed text-muted-foreground max-w-xs">
                Private AI Knowledge Intelligence Platform for modern enterprises. Search, verify,
                and collaborate across internal documents.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/#features" className="hover:text-foreground">Features</a></li>
                <li><a href="/#solutions" className="hover:text-foreground">How It Works</a></li>
                <li><a href="/#pricing" className="hover:text-foreground">Pricing</a></li>
                <li><Link to="/app" className="hover:text-foreground">Interactive Workspace</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
                Resources
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/#faq" className="hover:text-foreground">Documentation & FAQ</a></li>
                <li><a href="/#security" className="hover:text-foreground">Security Architecture</a></li>
                <li><Link to="/app/help" className="hover:text-foreground">Help Center</Link></li>
                <li><Link to="/app/help" className="hover:text-foreground">Contact Support</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
                Company & Legal
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/#top" className="hover:text-foreground">About Nexus AI</a></li>
                <li><a href="/#security" className="hover:text-foreground">Privacy Policy</a></li>
                <li><a href="/#security" className="hover:text-foreground">Terms of Service</a></li>
                <li className="flex items-center gap-3 pt-1">
                  <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground">GitHub</a>
                  <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-foreground">LinkedIn</a>
                  <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-foreground">X</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Nexus AI Enterprise Platform. Frontend Demo Workspace.</span>
            <span>Built for secure backend RAG integration</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
