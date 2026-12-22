import { useState, type FormEvent } from "react";
import type { FranchiseIdentityInput } from "./franchise.types";
import { StatusPill } from "../../components/ui/Primitives";

type Props = {
  onCreate: (identity: FranchiseIdentityInput) => void;
};

const initialValues: FranchiseIdentityInput = {
  primaryName: "",
  secondaryName: "",
  abbreviation: "",
  primaryColour: "#173D2A",
  secondaryColour: "#B7F000"
};

export default function FranchiseOnboarding({ onCreate }: Props) {
  const [values, setValues] = useState<FranchiseIdentityInput>(initialValues);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FranchiseIdentityInput>(key: K, value: FranchiseIdentityInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (error) setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const primaryName = values.primaryName.trim().replace(/\s+/g, " ");
    const secondaryName = values.secondaryName.trim().replace(/\s+/g, " ");
    const abbreviation = values.abbreviation.trim().toUpperCase();
    const colourPattern = /^#[0-9A-Fa-f]{6}$/;

    if (!primaryName || primaryName.length > 60 || !/[A-Za-z0-9]/.test(primaryName)) {
      setError("Enter a primary name between 1 and 60 characters.");
      return;
    }
    if (!secondaryName || secondaryName.length > 60 || !/[A-Za-z0-9]/.test(secondaryName)) {
      setError("Enter a secondary name between 1 and 60 characters.");
      return;
    }
    if (!/^[A-Z]{3,4}$/.test(abbreviation)) {
      setError("Use a 3–4 letter uppercase abbreviation.");
      return;
    }
    if (!colourPattern.test(values.primaryColour) || !colourPattern.test(values.secondaryColour)) {
      setError("Enter valid six-digit hexadecimal colours.");
      return;
    }
    if (values.primaryColour.toUpperCase() === values.secondaryColour.toUpperCase()) {
      setError("Primary and secondary colours must be different.");
      return;
    }

    onCreate({
      ...values,
      primaryName,
      secondaryName,
      abbreviation,
      primaryColour: values.primaryColour.toUpperCase(),
      secondaryColour: values.secondaryColour.toUpperCase()
    });
  }

  return (
    <section className="franchise-workflow" aria-labelledby="franchise-create-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FRANCHISE REGISTRATION</p>
          <h2 id="franchise-create-title">Establish your franchise</h2>
        </div>
        <StatusPill tone="preview">Local Preview · M2</StatusPill>
      </div>

      <div className="franchise-form-panel">
        <p className="intro-copy">
          Define the core public identity of your organisation. These details match the
          current JARVIS franchise identity contract; this screen remains a local preview
          until the profile provisioning permission and franchise API deployment are completed.
        </p>

        <form className="franchise-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="franchise-primary-name">Primary name</label>
          <input id="franchise-primary-name" name="primaryName" value={values.primaryName}
            onChange={(event) => update("primaryName", event.target.value)} maxLength={60}
            autoComplete="off" placeholder="e.g. North Sydney" aria-invalid={error !== null} />

          <label htmlFor="franchise-secondary-name">Secondary name</label>
          <input id="franchise-secondary-name" name="secondaryName" value={values.secondaryName}
            onChange={(event) => update("secondaryName", event.target.value)} maxLength={60}
            autoComplete="off" placeholder="e.g. Bears" aria-invalid={error !== null} />

          <label htmlFor="franchise-abbreviation">Abbreviation</label>
          <input id="franchise-abbreviation" name="abbreviation" value={values.abbreviation}
            onChange={(event) => update("abbreviation", event.target.value.toUpperCase())}
            maxLength={4} autoComplete="off" placeholder="e.g. NSB" aria-invalid={error !== null} />

          <label htmlFor="franchise-primary-colour">Primary colour (hex)</label>
          <input id="franchise-primary-colour" name="primaryColour" value={values.primaryColour}
            onChange={(event) => update("primaryColour", event.target.value)} maxLength={7}
            autoComplete="off" placeholder="#173D2A" aria-invalid={error !== null} />

          <label htmlFor="franchise-secondary-colour">Secondary colour (hex)</label>
          <input id="franchise-secondary-colour" name="secondaryColour" value={values.secondaryColour}
            onChange={(event) => update("secondaryColour", event.target.value)} maxLength={7}
            autoComplete="off" placeholder="#B7F000" aria-invalid={error !== null} />

          {error ? <p className="field-error" role="alert">{error}</p> : (
            <p className="field-help">Names: 1–60 characters. Abbreviation: 3–4 uppercase letters. Colours: #RRGGBB.</p>
          )}
          <button className="primary-action" type="submit">Create identity preview</button>
        </form>
      </div>

      <div className="notice-panel">
        <span className="notice-symbol" aria-hidden="true">i</span>
        <div>
          <strong>Franchise persistence is not active yet</strong>
          <p>
            Account sign-in and session support are implemented. This form remains a temporary
            browser preview until safe account-profile provisioning is available and the trusted
            franchise API is separately deployed. No franchise data is written to JARVIS.
          </p>
        </div>
      </div>
    </section>
  );
}
