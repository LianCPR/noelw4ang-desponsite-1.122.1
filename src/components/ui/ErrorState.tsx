import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Card } from "./Card";
import { Typography } from "./Typography";

export interface ErrorStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function ErrorState({ title, description, action }: ErrorStateProps) {
  return (
    <Card
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-center gap-4 border-semantic-error/30 py-10 text-center"
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-full bg-semantic-error-bg text-semantic-error"
        aria-hidden="true"
      >
        <AlertTriangle className="h-6 w-6" />
      </div>
      <Typography variant="h3" as="h2">
        {title}
      </Typography>
      <Typography variant="body" className="text-brown-600">
        {description}
      </Typography>
      {action && <div className="pt-2">{action}</div>}
    </Card>
  );
}
