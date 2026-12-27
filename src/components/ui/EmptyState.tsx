import type { ReactNode } from "react";
import { Card } from "./Card";
import { Typography } from "./Typography";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="mx-auto flex max-w-lg flex-col items-center gap-4 py-10 text-center">
      {icon && (
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-burgundy-600"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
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
