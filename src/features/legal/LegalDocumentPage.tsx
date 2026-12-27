import { ArrowLeft, ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button, Card, Container, Typography } from "@/components/ui";

export type LegalDocumentKey = "terms" | "privacy";

interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets: string[];
}

export interface LegalDocumentPageProps {
  documentKey: LegalDocumentKey;
}

export function LegalDocumentPage({ documentKey }: LegalDocumentPageProps) {
  const { t } = useTranslation(["legal"]);

  const isTerms = documentKey === "terms";
  const title = isTerms ? t("legal:terms.title") : t("legal:privacy.title");
  const subtitle = isTerms ? t("legal:terms.subtitle") : t("legal:privacy.subtitle");
  const summaryTitle = isTerms ? t("legal:terms.summaryTitle") : t("legal:privacy.summaryTitle");
  const summaryPoints = t(isTerms ? "legal:terms.summaryPoints" : "legal:privacy.summaryPoints", {
    returnObjects: true,
  }) as string[];
  const sections = t(isTerms ? "legal:terms.sections" : "legal:privacy.sections", {
    returnObjects: true,
  }) as LegalSection[];

  const companionTo = isTerms ? "/privacy" : "/terms";
  const companionLabel = isTerms ? t("legal:shared.switchToPrivacy") : t("legal:shared.switchToTerms");
  const BadgeIcon = isTerms ? FileText : ShieldCheck;

  return (
    <Container className="py-10 md:py-14">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 space-y-4 border-b border-[#E6DBC9] pb-8">
          <div className="inline-flex items-center gap-2 rounded-pill border border-[#E6DBC9] bg-cream-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-burgundy-600">
            <BadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("legal:shared.badge")}</span>
          </div>

          <Typography variant="h1" as="h1" className="text-brown-900">
            {title}
          </Typography>

          <Typography variant="bodyLg" className="max-w-3xl">
            {subtitle}
          </Typography>

          <Typography variant="caption" className="text-brown-600">
            {t("legal:shared.lastUpdatedLabel")}{" "}
            <span className="font-semibold text-brown-900">{t("legal:shared.lastUpdatedDate")}</span>
          </Typography>
        </header>

        <Card className="mb-10 border-gold-200 bg-cream-50">
          <Typography variant="h3" as="h2" className="mb-3 text-burgundy-600">
            {summaryTitle}
          </Typography>
          <ul className="space-y-2 text-sm text-brown-900">
            {Array.isArray(summaryPoints) &&
              summaryPoints.map((point, index) => (
                <li key={index} className="flex items-start gap-2.5 leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-700"
                  />
                  <span>{point}</span>
                </li>
              ))}
          </ul>
        </Card>

        <div className="grid gap-10 lg:grid-cols-[240px_1fr] lg:items-start">
          <nav
            aria-label={t("legal:shared.contentsHeading")}
            className="rounded-lg border border-[#E6DBC9] bg-cream-50 p-4 lg:sticky lg:top-24"
          >
            <Typography variant="micro" as="p" className="mb-3 text-brown-600">
              {t("legal:shared.contentsHeading")}
            </Typography>
            <ol className="space-y-1.5 text-sm">
              {Array.isArray(sections) &&
                sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded px-2 py-1 text-brown-700 transition-colors hover:bg-cream-200 hover:text-burgundy-600"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
            </ol>
          </nav>

          <article className="space-y-8">
            {Array.isArray(sections) &&
              sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24 space-y-3">
                  <Typography variant="h3" as="h2" className="text-brown-900">
                    {section.title}
                  </Typography>

                  {section.paragraphs.map((paragraph, pIndex) => (
                    <Typography key={pIndex} variant="body" className="text-brown-700">
                      {paragraph}
                    </Typography>
                  ))}

                  {section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1 text-base leading-[1.6] text-brown-700">
                      {section.bullets.map((bullet, bIndex) => (
                        <li key={bIndex} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy-600"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
          </article>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DBC9] pt-8">
          <Link to="/">
            <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("legal:shared.backHome")}
            </Button>
          </Link>

          <Link to={companionTo}>
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              {companionLabel}
            </Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}
