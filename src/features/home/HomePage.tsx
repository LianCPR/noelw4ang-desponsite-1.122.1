import {
  ArrowRight,
  Camera,
  Frame,
  Images,
  Mail,
  ShieldCheck,
  Sparkles,
  Stamp,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { GentleSnowfall, SectionReveal } from "@/components/shared/MotionPrimitives";
import { Button, Card, Container, Typography } from "@/components/ui";
import { FEATURED_FRAME_CONCEPTS } from "@/features/home/data/homeCatalog";

export default function HomePage() {
  const { t } = useTranslation(["home", "common"]);

  return (
    <div className="overflow-x-clip">
      {/* A. Hero Section */}
      <section className="relative border-b border-[#E6DBC9] bg-cream-100 py-12 md:py-20">
        <GentleSnowfall />
        <Container className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-pill border border-gold-400/50 bg-gold-100 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brown-900">
              <span>{t("home:eyebrow")}</span>
            </div>

            <Typography variant="display" as="h1" className="text-brown-900">
              {t("home:heroTitle")}
            </Typography>

            <Typography variant="bodyLg" className="max-w-2xl">
              {t("home:heroSubtitle")}
            </Typography>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/photobooth">
                <Button size="lg" leftIcon={<Camera className="h-5 w-5" />}>
                  {t("common:actions.getStarted")}
                </Button>
              </Link>
              <Link to="/studio">
                <Button variant="secondary" size="lg" leftIcon={<Sparkles className="h-5 w-5" />}>
                  {t("common:actions.openStudio")}
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-2 pt-2 text-xs font-medium text-forest-700">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t("common:privacy.localBadge")}</span>
            </div>
          </div>

          {/* Layered Tactile Collage Composition */}
          <div className="lg:col-span-5">
            <Card className="relative border-gold-400/40 bg-cream-50 p-5 shadow-polaroid md:p-6">
              <div className="grid grid-cols-2 items-center gap-4">
                <div className="space-y-2.5 rounded-md border border-[#E6DBC9] bg-cream-100 p-3 shadow-noel-sm">
                  <div className="aspect-[4/3] rounded-xs bg-burgundy-600/15" />
                  <div className="aspect-[4/3] rounded-xs bg-forest-700/15" />
                  <div className="aspect-[4/3] rounded-xs bg-gold-400/25" />
                  <p className="pt-1 text-center font-mono text-[10px] uppercase tracking-widest text-brown-600">
                    {t("home:heroStripLabel")}
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-gold-400/50 bg-midnight p-4 text-cream-100 shadow-noel-md">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-gold-400">
                      {t("home:heroPostcardLabel")}
                    </span>
                    <Stamp className="h-4 w-4 text-gold-400" aria-hidden="true" />
                  </div>
                  <div className="my-4 aspect-square rounded-xs border border-gold-400/30 bg-cream-100/10" />
                  <p className="font-script text-xl text-gold-100">{t("home:heroPostcardWish")}</p>
                </div>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      {/* B. Creative Entry Points (Varied Editorial Composition) */}
      <section className="py-14 md:py-20">
        <Container className="space-y-10">
          <div className="space-y-2 text-center">
            <Typography variant="h2" as="h2">
              {t("home:entriesHeading")}
            </Typography>
            <Typography variant="body" className="mx-auto max-w-xl text-brown-600">
              {t("home:entriesSubheading")}
            </Typography>
          </div>

          <SectionReveal className="space-y-5">
            {/* Primary Spotlight Row: Photobooth + Studio */}
            <div className="grid gap-5 md:grid-cols-2">
              <Card
                interactive
                className="flex flex-col justify-between gap-6 border-burgundy-600/25 bg-cream-50"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-pill bg-gold-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-burgundy-600">
                      {t("home:entries.photobooth.badge")}
                    </span>
                    <Camera className="h-5 w-5 text-burgundy-600" aria-hidden="true" />
                  </div>
                  <Typography variant="h3" as="h3">
                    {t("home:entries.photobooth.title")}
                  </Typography>
                  <Typography variant="body" className="text-brown-600">
                    {t("home:entries.photobooth.description")}
                  </Typography>
                </div>
                <div>
                  <Link to="/photobooth">
                    <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      {t("home:entries.photobooth.cta")}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card
                interactive
                className="flex flex-col justify-between gap-6 border-forest-700/25 bg-cream-50"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-pill bg-semantic-success-bg px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-700">
                      {t("home:entries.studio.badge")}
                    </span>
                    <Sparkles className="h-5 w-5 text-forest-700" aria-hidden="true" />
                  </div>
                  <Typography variant="h3" as="h3">
                    {t("home:entries.studio.title")}
                  </Typography>
                  <Typography variant="body" className="text-brown-600">
                    {t("home:entries.studio.description")}
                  </Typography>
                </div>
                <div>
                  <Link to="/studio">
                    <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      {t("home:entries.studio.cta")}
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>

            {/* Supporting Row: Frames, Memories, Postcards */}
            <div className="grid gap-5 md:grid-cols-3">
              <Link to="/frames" className="group block no-underline">
                <Card interactive className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <Frame className="h-5 w-5 text-burgundy-600" aria-hidden="true" />
                    <Typography
                      variant="h3"
                      as="h3"
                      className="transition-colors group-hover:text-burgundy-600"
                    >
                      {t("home:entries.frames.title")}
                    </Typography>
                    <Typography variant="caption">
                      {t("home:entries.frames.description")}
                    </Typography>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-600">
                    {t("home:entries.frames.cta")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Card>
              </Link>

              <Link to="/memories" className="group block no-underline">
                <Card interactive className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <Images className="h-5 w-5 text-forest-700" aria-hidden="true" />
                    <Typography
                      variant="h3"
                      as="h3"
                      className="transition-colors group-hover:text-forest-700"
                    >
                      {t("home:entries.memories.title")}
                    </Typography>
                    <Typography variant="caption">
                      {t("home:entries.memories.description")}
                    </Typography>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">
                    {t("home:entries.memories.cta")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Card>
              </Link>

              <Link to="/postcards" className="group block no-underline">
                <Card interactive className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <Mail className="h-5 w-5 text-burgundy-600" aria-hidden="true" />
                    <Typography
                      variant="h3"
                      as="h3"
                      className="transition-colors group-hover:text-burgundy-600"
                    >
                      {t("home:entries.postcards.title")}
                    </Typography>
                    <Typography variant="caption">
                      {t("home:entries.postcards.description")}
                    </Typography>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy-600">
                    {t("home:entries.postcards.cta")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Card>
              </Link>
            </div>
          </SectionReveal>
        </Container>
      </section>

      {/* C. Featured Frames (6 Signature Concepts) */}
      <section className="border-y border-[#E6DBC9] bg-cream-200/60 py-14 md:py-20">
        <Container className="space-y-10">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <Typography variant="micro" as="p" className="text-burgundy-600">
                {t("home:framesSection.eyebrow")}
              </Typography>
              <Typography variant="h2" as="h2">
                {t("home:framesSection.heading")}
              </Typography>
              <Typography variant="body" className="max-w-xl text-brown-600">
                {t("home:framesSection.subheading")}
              </Typography>
            </div>
            <Link to="/frames">
              <Button variant="tertiary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                {t("home:framesSection.viewAll")}
              </Button>
            </Link>
          </div>

          <SectionReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_FRAME_CONCEPTS.map((frame) => (
              <Link
                key={frame.id}
                to={`/frames?theme=${frame.id}`}
                className="group block no-underline"
              >
                <Card interactive className="flex items-center gap-4 p-4">
                  <div
                    className={`flex h-24 w-16 shrink-0 flex-col justify-between rounded-sm border p-1.5 shadow-noel-sm ${frame.frameBgClass} ${frame.frameBorderClass}`}
                    aria-hidden="true"
                  >
                    <div className={`h-8 rounded-xs ${frame.slotBgClass}`} />
                    <div className={`h-8 rounded-xs ${frame.slotBgClass}`} />
                    <span className={`text-center font-mono text-[8px] ${frame.accentTextClass}`}>
                      NOEL
                    </span>
                  </div>
                  <div className="space-y-1">
                    <Typography
                      variant="h3"
                      as="h3"
                      className="text-lg transition-colors group-hover:text-burgundy-600"
                    >
                      {t(`home:framesSection.themes.${frame.id}.name`)}
                    </Typography>
                    <Typography variant="caption">
                      {t(`home:framesSection.themes.${frame.id}.mood`)}
                    </Typography>
                  </div>
                </Card>
              </Link>
            ))}
          </SectionReveal>
        </Container>
      </section>

      {/* D. Christmas Memories Introduction */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionReveal className="grid items-center gap-10 lg:grid-cols-12">
            <div className="order-2 grid grid-cols-2 gap-4 lg:order-1 lg:col-span-5">
              <Card className="-rotate-2 bg-cream-50 p-3 shadow-polaroid">
                <div className="aspect-[4/5] rounded-xs bg-burgundy-600/15" />
                <p className="pt-3 text-center font-script text-base text-brown-900">
                  {t("home:memoriesSection.sampleCaption1")}
                </p>
              </Card>
              <Card className="mt-6 rotate-2 bg-cream-50 p-3 shadow-polaroid">
                <div className="aspect-[4/5] rounded-xs bg-forest-700/15" />
                <p className="pt-3 text-center font-script text-base text-brown-900">
                  {t("home:memoriesSection.sampleCaption2")}
                </p>
              </Card>
            </div>

            <div className="order-1 space-y-5 lg:order-2 lg:col-span-7">
              <Typography variant="micro" as="p" className="text-forest-700">
                {t("home:memoriesSection.eyebrow")}
              </Typography>
              <Typography variant="h2" as="h2">
                {t("home:memoriesSection.heading")}
              </Typography>
              <Typography variant="bodyLg">{t("home:memoriesSection.description")}</Typography>
              <div>
                <Link to="/memories">
                  <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {t("home:memoriesSection.cta")}
                  </Button>
                </Link>
              </div>
            </div>
          </SectionReveal>
        </Container>
      </section>

      {/* E. Postcard Introduction */}
      <section className="border-t border-[#E6DBC9] bg-cream-50 py-14 md:py-20">
        <Container>
          <SectionReveal className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <Typography variant="micro" as="p" className="text-burgundy-600">
                {t("home:postcardSection.eyebrow")}
              </Typography>
              <Typography variant="h2" as="h2">
                {t("home:postcardSection.heading")}
              </Typography>
              <Typography variant="bodyLg">{t("home:postcardSection.description")}</Typography>
              <div>
                <Link to="/postcards">
                  <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {t("home:postcardSection.cta")}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Card className="border-gold-400/50 bg-cream-100 p-6 shadow-polaroid">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="aspect-[4/5] rounded-sm border border-gold-400/40 bg-forest-700/15" />
                  <div className="flex flex-col justify-between border-t border-brown-300 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <div className="flex justify-end">
                      <span className="inline-flex h-10 w-8 items-center justify-center rounded-xs border border-burgundy-600/40 bg-cream-50 text-burgundy-600">
                        <Stamp className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="space-y-2 py-4">
                      <p className="font-mono text-xs text-brown-600">
                        {t("home:postcardSection.previewTo")}
                      </p>
                      <p className="font-script text-xl leading-snug text-brown-900">
                        {t("home:postcardSection.previewWish")}
                      </p>
                      <p className="font-mono text-xs text-brown-600">
                        {t("home:postcardSection.previewFrom")}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </SectionReveal>
        </Container>
      </section>
    </div>
  );
}
