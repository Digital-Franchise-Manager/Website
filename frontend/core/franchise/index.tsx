import { useState } from "react";
import FranchiseOnboarding from "./FranchiseOnboarding";
import FranchiseProfile from "./FranchiseProfile";
import FranchiseProgression from "./FranchiseProgression";
import ConstructionStudio from "./ConstructionStudio";
import type { FranchiseDraft, FranchiseIdentityInput } from "./franchise.types";

export default function FranchiseOverview() {
  const [franchise, setFranchise] = useState<FranchiseDraft | null>(null);
  function handleCreate(identity: FranchiseIdentityInput) {
    setFranchise({ ...identity, displayName: [identity.primaryName, identity.secondaryName].join(" "), status: "preview" });
  }
  return (
    <section className="page-content">
      {franchise ? (
        <>
          <FranchiseProfile franchise={franchise} onEdit={() => setFranchise(null)} />
          <FranchiseProgression />
          <ConstructionStudio franchiseId={franchise.abbreviation.toLowerCase()} />
        </>
      ) : <FranchiseOnboarding onCreate={handleCreate} />}
    </section>
  );
}
