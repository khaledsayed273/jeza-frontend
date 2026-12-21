import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ChevronDown } from "lucide-react";
import { useLang } from "../contexts/LanguageContext";
import { useAuth } from "../_core/hooks/useAuth";
import { api } from "../lib/api";
import { NAV_GROUPS } from "../lib/navigation";


const LOGO_URL_DEFAULT =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663364198732/2vuJLs9j7vTiL4E4emfRJ8/muwakaba_logo_v2-SCNMsUQ2s4hs6UtaXq88Y7.webp";
const VISION_URL = "/assets/vision2030_transparent_777ae1b1.png";

const MENU_FONT = "'Cairo', sans-serif";

export default function HomeNavbar() {
  const [location, navigate] = useLocation();
  const { t } = useLang();
  const { user, loading, logout } = useAuth();
  const { data: siteConfig } = api.config.getAll.useQuery();
  const LOGO_URL = siteConfig?.logo_url ?? LOGO_URL_DEFAULT;

  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const scrollLocked = useRef(false);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const onScroll = () => {
      nav.dataset.scrolled = String(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeMobileMenu();
      clearPinsExcept();
      const active = document.activeElement as HTMLElement | null;
      if (active && navRef.current?.contains(active)) active.blur();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) clearPinsExcept();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(
    () => () => {
      if (scrollLocked.current) document.body.style.overflow = "";
    },
    []
  );

  const closeMobileMenu = () => {
    if (menuRef.current?.open) {
      menuRef.current.open = false;
      document.body.style.overflow = "";
      scrollLocked.current = false;
    }
  };

  const toggleMobileScroll = (open: boolean) => {
    document.body.style.overflow = open ? "hidden" : "";
    scrollLocked.current = open;
  };

  const goto = (path: string) => {
    closeMobileMenu();
    navigate(path);
  };

  /* Desktop dropdown "pin" — imperative dataset writes, zero re-renders */
  const clearPinsExcept = (keep?: Element) => {
    navRef.current?.querySelectorAll<HTMLElement>(".nav-group[data-open]").forEach((el) => {
      if (el !== keep) el.removeAttribute("data-open");
    });
  };

  const togglePin = (wrapper: HTMLElement) => {
    const wasPinned = wrapper.dataset.open === "true";
    clearPinsExcept(wrapper);
    if (wasPinned) wrapper.removeAttribute("data-open");
    else wrapper.setAttribute("data-open", "true");
  };

  return (
    <>
    <nav ref={navRef} className="home-nav fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto h-16 flex items-center justify-between px-5 lg:px-12">
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="nav-fg flex items-center gap-2 shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ fontFamily: MENU_FONT }}
        >
          <img src={LOGO_URL} alt="مواكبة" className="w-9 h-9 object-contain rounded-xl" />
          <span
            className="font-black text-base"
            style={{ fontFamily: "'Noto Naskh Arabic', serif" }}
          >
            {t("مواكبة", "Muwakaba")}
          </span>
        </button>

        {/* Desktop: group triggers with CSS hover/focus dropdowns */}
        <div className="hidden lg:flex items-center gap-0.5" style={{ fontFamily: MENU_FONT }}>
          {NAV_GROUPS.map((group) => {
            const isActive = group.items.some((item) => item.path === location);
            return (
              <div
                key={group.titleEn}
                className="nav-group group relative h-16 flex items-center"
                onMouseEnter={(e) => clearPinsExcept(e.currentTarget)}
              >
                <button
                  aria-haspopup="true"
                  onClick={(e) => togglePin(e.currentTarget.closest(".nav-group") as HTMLElement)}
                  className="nav-trigger relative flex items-center gap-1 px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  {t(group.titleAr, group.titleEn)}
                  <ChevronDown
                    size={13}
                    className="nav-chev transition-[rotate] duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                    style={{ opacity: 0.7 }}
                  />
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                      style={{ background: "var(--accent)" }}
                    />
                  )}
                </button>

                <div
                  role="menu"
                  className="nav-panel absolute top-full inset-s-0 pt-2 invisible opacity-0 -translate-y-1 transition-all duration-150 ease-out
                             group-hover:visible group-hover:opacity-100 group-hover:translate-y-0
                             group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0"
                >
                  <div
                    className="w-64 rounded-xl border border-border bg-popover text-popover-foreground p-2 shadow-xl"
                  >
                    {group.items.map((item) => {
                      const active = item.path === location;
                      return (
                        <button
                          key={item.path}
                          role="menuitem"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            clearPinsExcept();
                            goto(item.path);
                          }}
                          className={`w-full text-start rounded-lg px-3 py-2 text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            active
                              ? "bg-primary/10 text-primary font-bold"
                              : "text-foreground font-medium hover:bg-muted"
                          }`}
                          style={{ fontFamily: MENU_FONT }}
                        >
                          {t(item.labelAr, item.labelEn)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right side: account actions */}
        <div className="flex items-center gap-2" style={{ fontFamily: MENU_FONT }}>
          {loading ? null : user ? (
            <>
              <button
                onClick={() => navigate("/account")}
                className="nav-soft-btn hidden lg:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {user.name || user.email}
              </button>
              <button
                onClick={() => navigate("/my-dashboard")}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{
                  background: "color-mix(in oklch, var(--primary) 25%, transparent)",
                  color: "white",
                  border: "1px solid color-mix(in oklch, var(--primary) 40%, transparent)",
                }}
              >
                <span className="hidden lg:inline">{t("لوحتي", "Dashboard")}</span>
                <span className="lg:hidden" aria-hidden="true">📊</span>
              </button>
              <button
                onClick={() => logout()}
                className="nav-soft-btn text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("خروج", "Logout")}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="nav-soft-btn text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("دخول", "Login")}
              </button>
              <button
                onClick={() => navigate("/register")}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{
                  background: "color-mix(in oklch, var(--primary) 30%, transparent)",
                  color: "white",
                  border: "1px solid color-mix(in oklch, var(--primary) 40%, transparent)",
                }}
              >
                {t("تسجيل", "Register")}
              </button>
            </>
          )}

          <details
            ref={menuRef}
            className="lg:hidden group relative"
            onToggle={(e) => toggleMobileScroll((e.currentTarget as HTMLDetailsElement).open)}
          >
            <summary
              aria-label={t("القائمة", "Menu")}
              aria-haspopup="true"
              className="nav-soft-btn flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 group-open:hidden" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 hidden group-open:block" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="6" y1="18" x2="18" y2="6" />
              </svg>
            </summary>
          </details>

          <img src={VISION_URL} alt="رؤية 2030" className="h-6 w-auto" style={{ opacity: 0.9 }} />
        </div>
      </div>
    </nav>

    {/* Mobile panel — OUTSIDE the nav on purpose (viewport-based fixed) */}
    <div className="home-mobile-layer">
      <div
        onClick={closeMobileMenu}
        className="fixed inset-0 z-40 bg-black/45 animate-in fade-in duration-200"
      />

      {/* Panel */}
      <div className="fixed top-16 left-3 right-3 z-50 rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200 max-h-[calc(100dvh-5rem)]">
              <div className="overflow-y-auto">
                {NAV_GROUPS.map((group) => {
                  const groupActive = group.items.some((item) => item.path === location);
                  return (
                    <div
                      key={group.titleEn}
                      className="px-4 py-3 border-b border-border last:border-b-0"
                    >
                      <h3
                        className="text-[11px] font-bold mb-1.5 flex items-center gap-1.5 text-accent"
                        style={{ fontFamily: MENU_FONT }}
                      >
                        {groupActive && (
                          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: "var(--accent)" }} />
                        )}
                        {t(group.titleAr, group.titleEn)}
                      </h3>
                      <div className="flex flex-col">
                        {group.items.map((item) => {
                          const active = item.path === location;
                          return (
                            <button
                              key={item.path}
                              onClick={() => goto(item.path)}
                              className={`text-start rounded-lg px-3 py-2.5 text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                active
                                  ? "bg-primary/10 text-primary font-bold"
                                  : "text-foreground font-medium hover:bg-muted"
                              }`}
                              style={{ fontFamily: MENU_FONT }}
                            >
                              {t(item.labelAr, item.labelEn)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
      </div>
    </div>
    </>
  );
}