export type FinanceRecordType = 'Budget' | 'Income' | 'Operating expenditure' | 'Maintenance expenditure' | 'Capital expenditure';
export type FinanceApprovalStatus = 'Not submitted' | 'Pending approval' | 'Approved' | 'Rejected' | 'Reconciled';
export type FinancePeriodStatus = 'Not configured' | 'Open' | 'Closed';

export type StadiumFinanceRecord = {
  id: string;
  type: FinanceRecordType;
  category: string;
  description: string;
  amountMinorUnits: number | null;
  currency: 'AUD';
  transactionDate: string | null;
  budgetPeriod: string;
  approvalStatus: FinanceApprovalStatus;
  evidence: string;
  sourceReference: string;
  reconciliationStatus: 'Not reconciled' | 'Reconciled';
};

export type StadiumBudgetPeriod = {
  id: string;
  label: string;
  startDate: string | null;
  endDate: string | null;
  status: FinancePeriodStatus;
  approvedBudgetMinorUnits: number | null;
  approvalReference: string;
};

export type StadiumFinanceControl = {
  title: string;
  detail: string;
  status: 'Not configured' | 'Approval required' | 'Not connected';
};

export const STADIUM_FINANCE_DOMAINS = [
  {
    id: 'operating-budget',
    title: 'Operating budget',
    description: 'Budget periods, proposed allocations, approved limits, revisions and variance reporting.',
    controls: ['Budget owner', 'Period dates', 'Proposed allocation', 'Approval authority', 'Approved budget version'],
  },
  {
    id: 'revenue',
    title: 'Revenue and income',
    description: 'Stadium-generated income streams recorded against verified source documents.',
    controls: ['Ticketing and venue hire', 'Food and beverage concessions', 'Sponsorship and signage', 'Events and other venue income', 'Settlement and source reference'],
  },
  {
    id: 'operating-expenditure',
    title: 'Operating expenditure',
    description: 'Recurring and event-related operating costs with supplier and approval evidence.',
    controls: ['Utilities and services', 'Cleaning and waste', 'Event operations', 'Insurance and administration', 'Supplier invoice and approval'],
  },
  {
    id: 'maintenance-expenditure',
    title: 'Maintenance and infrastructure',
    description: 'Repairs, inspections, servicing and approved infrastructure maintenance expenditure.',
    controls: ['Work order reference', 'Related stadium asset', 'Maintenance classification', 'Supplier and invoice', 'Completion evidence'],
  },
  {
    id: 'asset-acquisition',
    title: 'Asset acquisition costs',
    description: 'Capital acquisition commitments linked to the stadium asset register without duplicating asset master data.',
    controls: ['Linked asset record', 'Purchase approval', 'Supplier and purchase order', 'Invoice and payment reference', 'Capital classification'],
  },
  {
    id: 'reporting',
    title: 'Financial reporting and forecasting',
    description: 'Period-based reporting, approved forecast assumptions, commitments and variance explanations.',
    controls: ['Reporting period', 'Source ledger snapshot', 'Forecast assumptions', 'Variance explanation', 'Reviewer sign-off'],
  },
] as const;

export type StadiumFinanceDomainId = typeof STADIUM_FINANCE_DOMAINS[number]['id'];

export const STADIUM_FINANCE_PERIODS: StadiumBudgetPeriod[] = [
  {
    id: 'current-period',
    label: 'Current operating period',
    startDate: null,
    endDate: null,
    status: 'Not configured',
    approvedBudgetMinorUnits: null,
    approvalReference: 'Not recorded',
  },
];

export const STADIUM_FINANCE_RECORDS: StadiumFinanceRecord[] = [];

export const STADIUM_FINANCE_CONTROLS: StadiumFinanceControl[] = [
  { title: 'Role-based financial permissions', detail: 'Separate submitter, approver, finance administrator and read-only reporting permissions.', status: 'Not configured' },
  { title: 'Approval limits and delegation', detail: 'Authority matrix, transaction thresholds, delegation dates and conflict-of-interest controls.', status: 'Approval required' },
  { title: 'Segregation of duties', detail: 'A user must not approve their own submitted transaction or reconcile their own payment.', status: 'Approval required' },
  { title: 'Reconciliation and audit trail', detail: 'Immutable event history, source references, reconciliation evidence and controlled corrections.', status: 'Not connected' },
  { title: 'Financial period close', detail: 'Review outstanding items, lock the period and retain the signed close record.', status: 'Not configured' },
  { title: 'Forecast governance', detail: 'Record assumptions, version forecasts and distinguish forecasts from actual ledger values.', status: 'Approval required' },
];

export const STADIUM_FINANCE_BOUNDARIES = [
  'Stadium income and expenditure belong only to the stadium financial ledger.',
  'Franchise Treasury remains a separate commercial and franchise finance domain.',
  'DRL Classic Bank remains a separate fantasy competition mechanism.',
  'Stadium asset master data remains in the Stadium Asset Register; finance records reference asset IDs.',
  'No balances, budgets, transactions, forecasts or approvals are authoritative until supplied by server-side financial services.',
] as const;

export function getFinanceDomain(id: string) {
  return STADIUM_FINANCE_DOMAINS.find(domain => domain.id === id || domain.title === id);
}
