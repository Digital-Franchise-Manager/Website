export interface FranchiseDraft {
  displayName: string;
  status: "preview";
}

export interface FranchiseProfileProps {
  franchise: FranchiseDraft;
  onEdit: () => void;
}
