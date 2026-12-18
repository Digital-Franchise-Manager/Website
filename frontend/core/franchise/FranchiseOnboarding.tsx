import { useState, type FormEvent } from "react";
import {
  franchiseNameErrorMessage,
  normaliseFranchiseName,
  validateFranchiseName,
  type FranchiseNameError
} from "./franchise.validation";

type Props = {
  onCreate: (displayName: string) => void;
};

export default function FranchiseOnboarding({ onCreate }: Props) {
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<FranchiseNameError | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateFranchiseName(displayName);
    setError(validationError);

    if (!validationError) {
      onCreate(normaliseFranchiseName(displayName));
    }
  }

  return (
    <section className="franchise-workflow" aria-labelledby="franchise-create-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FRANCHISE REGISTRATION</p>
          <h2 id="franchise-create-title">Establish your franchise</h2>
        </div>
        <span className="state-label">M2 preview</span>
      </div>

      <div className="franchise-form-panel">
        <p className="intro-copy">
          Start by choosing the public name of your organisation. Account details,
          ownership records and franchise persistence are not collected in this preview.
        </p>

        <form className="franchise-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="franchise-display-name">Franchise display name</label>
          <input
            id="franchise-display-name"
            name="displayName"
            type="text"
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value);
              if (error) setError(null);
            }}
            maxLength={64}
            autoComplete="off"
            placeholder="Enter your franchise name"
            aria-invalid={error !== null}
            aria-describedby={error ? "franchise-name-error" : "franchise-name-help"}
          />
          {error ? (
            <p className="field-error" id="franchise-name-error" role="alert">
              {franchiseNameErrorMessage(error)}
            </p>
          ) : (
            <p className="field-help" id="franchise-name-help">
              3–48 characters. Letters, numbers and common name punctuation.
            </p>
          )}
          <button className="primary-action" type="submit">Create preview</button>
        </form>
      </div>

      <div className="notice-panel">
        <span className="notice-symbol" aria-hidden="true">i</span>
        <div>
          <strong>Preview only — no database connection</strong>
          <p>
            This workflow keeps the draft in the current browser session. It does not
            create an official franchise, write to JARVIS or transmit personal data.
          </p>
        </div>
      </div>
    </section>
  );
}
