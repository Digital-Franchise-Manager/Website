import { validateFranchiseDisplayName } from "../../../packages/contracts/src/franchise/index.js";

export type FranchiseNameError =
  | "required"
  | "too_short"
  | "too_long"
  | "invalid_characters";

export function validateFranchiseName(value: string): FranchiseNameError | null {
  const result = validateFranchiseDisplayName(value);
  return result.valid ? null : result.issue ?? "invalid_characters";
}

export function normaliseFranchiseName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function franchiseNameErrorMessage(error: FranchiseNameError): string {
  switch (error) {
    case "required":
      return "Enter a franchise name.";
    case "too_short":
      return "Use at least 3 characters.";
    case "too_long":
      return "Use no more than 48 characters.";
    case "invalid_characters":
      return "Use letters, numbers, spaces, apostrophes, ampersands, full stops or hyphens.";
  }
}
