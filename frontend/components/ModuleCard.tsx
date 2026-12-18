import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  children?: ReactNode;
};

export default function ModuleCard({ title, description, children }: Props) {
  return (
    <article className="module-card">
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </article>
  );
}
