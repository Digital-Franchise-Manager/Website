export interface FranchiseIdentityInput {
  primaryName: string;
  secondaryName: string;
  abbreviation: string;
  primaryColour: string;
  secondaryColour: string;
  tertiaryColour?: string;
  accentColour?: string;
}

export interface FranchiseIdentityRecord extends Omit<FranchiseIdentityInput, "tertiaryColour" | "accentColour"> {
  tertiaryColour?: string | null;
  accentColour?: string | null;
  launched: boolean;
}

export interface FranchiseDraft extends FranchiseIdentityInput {
  displayName: string;
  status: "preview";
}

export interface FranchiseProfileProps {
  franchise: FranchiseDraft;
  onEdit: () => void;
}
