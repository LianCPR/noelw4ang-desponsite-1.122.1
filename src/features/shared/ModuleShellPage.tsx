import { ArrowLeft, Construction } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button, Container, EmptyState, Typography } from "@/components/ui";

export interface ModuleShellPageProps {
  titleKey: string;
  descriptionKey: string;
}

export function ModuleShellPage({ titleKey, descriptionKey }: ModuleShellPageProps) {
  const { t } = useTranslation(["home", "common"]);

  return (
    <Container className="py-12 md:py-16">
      <div className="mb-8 space-y-2 text-center">
        <Typography variant="h1" as="h1">
          {t(titleKey)}
        </Typography>
        <Typography variant="body" className="mx-auto max-w-xl text-brown-600">
          {t(descriptionKey)}
        </Typography>
      </div>

      <EmptyState
        icon={<Construction className="h-6 w-6" />}
        title={t(titleKey)}
        description={t("common:status.comingSoon")}
        action={
          <Link to="/">
            <Button variant="tertiary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t("common:actions.backHome")}
            </Button>
          </Link>
        }
      />
    </Container>
  );
}
