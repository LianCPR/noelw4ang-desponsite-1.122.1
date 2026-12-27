import { Component, type ErrorInfo, type ReactNode } from "react";
import { withTranslation, type WithTranslation } from "react-i18next";
import { Button, Container, ErrorState } from "@/components/ui";

interface Props extends WithTranslation {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundaryInner extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary]", error, info);
    }
  }

  render() {
    const { hasError } = this.state;
    const { children, t } = this.props;

    if (hasError) {
      return (
        <Container className="py-16">
          <ErrorState
            title={t("errors:boundary.title")}
            description={t("errors:boundary.description")}
            action={
              <Button onClick={() => window.location.assign("/")}>
                {t("common:actions.reload")}
              </Button>
            }
          />
        </Container>
      );
    }

    return children;
  }
}

export const ErrorBoundary = withTranslation(["errors", "common"])(ErrorBoundaryInner);
