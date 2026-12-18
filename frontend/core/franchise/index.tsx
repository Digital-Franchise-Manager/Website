import { useState } from "react";
import FranchiseOnboarding from "./FranchiseOnboarding";
import FranchiseProfile from "./FranchiseProfile";
import type { FranchiseDraft } from "./franchise.types";

export default function FranchiseOverview() {
  const [franchise, setFranchise] = useState<FranchiseDraft | null>(null);

  function handleCreate(displayName: string) {
    setFranchise({ displayName, status: "preview" });
  }

  return (
    <section className="page-content">
      {franchise ? (
        <FranchiseProfile
          franchise={franchise}
          onEdit={() => setFranchise(null)}
        />
      ) : (
        <FranchiseOnboarding onCreate={handleCreate} />
      )}
    </section>
  );
}
