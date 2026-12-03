export class NightLedgerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NightLedgerError';
  }
}

export function toErrorMessage(err: unknown): string {
  if (err instanceof NightLedgerError) return err.message;
  console.error('Night Ledger failed', err);
  return 'Night Ledger could not finish that request. Run forge logs on the development environment for this invocation.';
}

const PROJECT_KEY = /^[A-Z][A-Z0-9]{1,9}$/;
const ISSUE_KEY = /^[A-Z][A-Z0-9]+-\d+$/;

export function normalizeProjectKey(value: string): string {
  const key = value.trim().toUpperCase();
  if (!PROJECT_KEY.test(key)) {
    throw new NightLedgerError('That project key is not in the shape Night Ledger can query.');
  }
  return key;
}

export function normalizeIssueKey(value: string): string {
  const key = value.trim().toUpperCase();
  if (!ISSUE_KEY.test(key)) {
    throw new NightLedgerError('That work item key is not in the shape Night Ledger can read.');
  }
  return key;
}
