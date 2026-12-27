import { Home } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button, Container, EmptyState, Typography } from "@/components/ui";

export default function NotFoundPage() {
  const { t } = useTranslation(["errors", "common"]);

  return (
    <Container className="py-16">
      <EmptyState
        icon={
          <Typography variant="h3" as="span">
            {t("errors:notFound.code")}
          </Typography>
        }
        title={t("errors:notFound.title")}
        description={t("errors:notFound.description")}
        action={
          <Link to="/">
            <Button leftIcon={<Home className="h-4 w-4" />}>{t("common:actions.backHome")}</Button>
          </Link>
        }
      />
    </Container>
  );
}
