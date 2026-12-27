import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AtSign,
  Camera,
  Download,
  ExternalLink,
  Facebook,
  Frame,
  Github,
  Globe,
  Home,
  Images,
  Instagram,
  Mail,
  Menu,
  Music2,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { APP_CONFIG } from "@/app/config/appConfig";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Container, GlassSurface, Modal, Typography } from "@/components/ui";
import { useUiStore } from "@/stores/uiStore";

const desktopNavItems = [
  { to: "/photobooth", key: "photobooth" },
  { to: "/studio", key: "studio" },
  { to: "/frames", key: "frames" },
  { to: "/postcards", key: "postcards" },
  { to: "/memories", key: "memories" },
  { to: "/export", key: "export" },
] as const;

const mobileNavItems = [
  { to: "/", key: "home", icon: Home, end: true },
  { to: "/photobooth", key: "photobooth", icon: Camera, end: false },
  { to: "/studio", key: "studioShort", icon: Sparkles, end: false },
  { to: "/frames", key: "frames", icon: Frame, end: false },
] as const;

const socialIconMap: Record<string, typeof Globe> = {
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  threads: AtSign,
  tiktok: Music2,
};

export function AppShell() {
  const { t, i18n } = useTranslation(["navigation", "common"]);
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const isMobileMoreOpen = useUiStore((s) => s.isMobileMoreOpen);
  const setMobileMoreOpen = useUiStore((s) => s.setMobileMoreOpen);
  const storageStatus = useUiStore((s) => s.storageStatus);
  const activeLang = i18n.language.startsWith("vi") ? "vi" : "en";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-cream-100 pb-24 text-brown-900 lg:pb-0">
      <a href="#main-content" className="noel-skip-link">
        {t("common:a11y.skipToContent")}
      </a>

      <header className="sticky top-0 z-[100] border-b border-[#E6DBC9] bg-cream-100/95 backdrop-blur-sm">
        <Container className="flex h-16 items-center justify-between gap-4">
          <NavLink
            to="/"
            className="font-display text-xl font-semibold tracking-[0.04em] text-burgundy-600 no-underline"
          >
            {APP_CONFIG.brandName}
          </NavLink>

          <nav
            aria-label={t("common:a11y.mainNavigation")}
            className="hidden items-center gap-1 lg:flex"
          >
            {desktopNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-[15px] font-medium transition-colors ${
                    isActive
                      ? "bg-gold-100 font-semibold text-burgundy-600"
                      : "text-brown-900 hover:bg-cream-200"
                  }`
                }
              >
                {t(`navigation:${item.key}`)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
          </div>
        </Container>
      </header>

      {storageStatus.mode === "memory-fallback" && (
        <div
          role="status"
          className="border-b border-semantic-warning/30 bg-semantic-warning-bg px-4 py-2 text-center text-xs font-medium text-brown-900"
        >
          {t("common:privacy.memoryFallbackNotice")}
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-[#E6DBC9] bg-cream-50 py-10">
        <Container className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Typography variant="h3" as="p" className="text-burgundy-600">
              {APP_CONFIG.brandName}
            </Typography>
            <Typography variant="caption">{t("common:tagline")}</Typography>
            <div>
              <LanguageSwitcher />
            </div>
          </div>

          <div className="space-y-2">
            <Typography variant="micro" as="p" className="text-brown-600">
              {t("navigation:footer.explore")}
            </Typography>
            <ul className="grid grid-cols-2 gap-1.5 text-sm">
              <li>
                <NavLink to="/" end className="text-brown-900 hover:text-burgundy-600">
                  {t("navigation:home")}
                </NavLink>
              </li>
              {desktopNavItems.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className="text-brown-900 hover:text-burgundy-600">
                    {t(`navigation:${item.key}`)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <Typography variant="micro" as="p" className="text-forest-700">
              {t("navigation:footer.privacyTitle")}
            </Typography>
            <Typography variant="caption">{t("navigation:footer.privacyNote")}</Typography>
          </div>

          <div className="space-y-2.5">
            <Typography variant="micro" as="p" className="text-burgundy-600">
              {t("navigation:footer.creditTitle")}
            </Typography>
            <p className="text-sm text-brown-700">
              {t("navigation:footer.creditBy")}{" "}
              <span className="font-semibold text-brown-900">{APP_CONFIG.creator.displayName}</span>
              <span className="block text-xs text-brown-600">
                {APP_CONFIG.creator.role[activeLang]}
              </span>
            </p>
            <a
              href={APP_CONFIG.creator.personalSite.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-pill border border-[#E6DBC9] bg-cream-100 px-3 py-1.5 text-xs font-semibold text-brown-900 transition-colors hover:border-burgundy-600/40 hover:bg-gold-100 hover:text-burgundy-600"
            >
              <Globe className="h-3.5 w-3.5 text-burgundy-600" aria-hidden="true" />
              <span>{t("navigation:footer.personalSite")}</span>
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
            <div
              aria-label={t("navigation:footer.socialsLabel")}
              className="flex flex-wrap items-center gap-2 pt-0.5"
            >
              {APP_CONFIG.creator.socials.map((social) => {
                const Icon = socialIconMap[social.id] ?? Globe;
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DBC9] bg-cream-100 text-brown-700 transition-colors hover:border-burgundy-600/40 hover:bg-gold-100 hover:text-burgundy-600"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </Container>

        <Container className="mt-8 flex flex-col gap-3 border-t border-[#E6DBC9] pt-6 text-xs text-brown-600 sm:flex-row sm:items-center sm:justify-between">
          <Typography variant="caption" className="text-xs text-brown-600/80">
            {t("navigation:footer.copyright")}
          </Typography>

          <nav aria-label={t("navigation:footer.privacyTitle")} className="flex flex-wrap items-center gap-4">
            <NavLink
              to="/terms"
              className={({ isActive }) =>
                `transition-colors hover:text-burgundy-600 ${
                  isActive ? "font-semibold text-burgundy-600" : "text-brown-700"
                }`
              }
            >
              {t("navigation:footer.terms")}
            </NavLink>
            <span aria-hidden="true" className="text-brown-300">
              ·
            </span>
            <NavLink
              to="/privacy"
              className={({ isActive }) =>
                `transition-colors hover:text-burgundy-600 ${
                  isActive ? "font-semibold text-burgundy-600" : "text-brown-700"
                }`
              }
            >
              {t("navigation:footer.privacy")}
            </NavLink>
          </nav>
        </Container>
      </footer>

      {/* Mobile & Tablet Liquid Glass Floating Dock (< 1024px) */}
      <nav
        aria-label={t("common:a11y.mobileNavigation")}
        className="pointer-events-none fixed inset-x-0 bottom-3 z-[100] px-3 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <GlassSurface
          borderRadius={9999}
          borderWidth={0.08}
          brightness={55}
          opacity={0.94}
          blur={14}
          backdropBlur={14}
          displace={1.8}
          backgroundOpacity={0.58}
          saturation={1.45}
          distortionScale={-28}
          redOffset={0}
          greenOffset={2}
          blueOffset={4}
          className="pointer-events-auto mx-auto w-full max-w-md p-1.5"
        >
          <div className="grid w-full grid-cols-5 items-center gap-1">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-1.5 text-[11px] font-medium transition-transform duration-150 active:scale-95 ${
                      isActive
                        ? "font-semibold text-burgundy-600"
                        : "text-brown-900/85 hover:text-brown-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : "mobile-liquid-glass-pill"}
                          transition={{ type: "spring", stiffness: 420, damping: 28, mass: 0.8 }}
                          aria-hidden="true"
                          className="noel-liquid-glass-pill absolute inset-0 -z-10 rounded-full"
                        />
                      )}
                      <Icon
                        className={`h-5 w-5 drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)] transition-transform duration-200 ${
                          isActive ? "scale-110" : "scale-100"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="max-w-full truncate text-[10.5px] leading-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]">
                        {t(`navigation:${item.key}`)}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
            <button
              type="button"
              aria-expanded={isMobileMoreOpen}
              aria-haspopup="dialog"
              onClick={() => setMobileMoreOpen(true)}
              className="relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-1.5 text-[11px] font-medium text-brown-900/85 transition-transform duration-150 hover:text-brown-900 active:scale-95"
            >
              {isMobileMoreOpen && (
                <span
                  aria-hidden="true"
                  className="noel-liquid-glass-pill absolute inset-0 -z-10 rounded-full"
                />
              )}
              <Menu
                className="h-5 w-5 drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]"
                aria-hidden="true"
              />
              <span className="drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)]">
                {t("navigation:more")}
              </span>
            </button>
          </div>
        </GlassSurface>
      </nav>

      <Modal
        open={isMobileMoreOpen}
        onClose={() => setMobileMoreOpen(false)}
        title={t("navigation:footer.explore")}
        closeLabel={t("common:actions.close")}
      >
        <div className="grid gap-2">
          <NavLink
            to="/memories"
            onClick={() => setMobileMoreOpen(false)}
            className="flex min-h-[48px] items-center gap-3 rounded-md border border-brown-300 bg-cream-100 px-4 font-medium text-brown-900"
          >
            <Images className="h-5 w-5 text-burgundy-600" aria-hidden="true" />
            <span>{t("navigation:memories")}</span>
          </NavLink>
          <NavLink
            to="/postcards"
            onClick={() => setMobileMoreOpen(false)}
            className="flex min-h-[48px] items-center gap-3 rounded-md border border-brown-300 bg-cream-100 px-4 font-medium text-brown-900"
          >
            <Mail className="h-5 w-5 text-forest-700" aria-hidden="true" />
            <span>{t("navigation:postcards")}</span>
          </NavLink>
          <NavLink
            to="/export"
            onClick={() => setMobileMoreOpen(false)}
            className="flex min-h-[48px] items-center gap-3 rounded-md border border-brown-300 bg-cream-100 px-4 font-medium text-brown-900"
          >
            <Download className="h-5 w-5 text-brown-900" aria-hidden="true" />
            <span>{t("navigation:export")}</span>
          </NavLink>
        </div>
      </Modal>
    </div>
  );
}
