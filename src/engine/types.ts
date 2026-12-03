export type IncidentClassId =
  | 'rate-parity'
  | 'ari-push'
  | 'restriction'
  | 'reservation-delivery'
  | 'oversell'
  | 'group-block'
  | 'mapping'
  | 'payment-folio';

export type ExposureId =
  | 'walk-risk'
  | 'guest-waiting'
  | 'parity-exposure'
  | 'silent-loss'
  | 'routine'
  | 'need-facts';

export type CallStrength = 'firm' | 'lean' | 'split' | 'insufficient';

export type GuestSituation = 'in-house' | 'arriving' | 'at-desk' | 'future' | 'unknown';

export type LozengeAppearance = 'default' | 'inprogress' | 'moved' | 'new' | 'removed' | 'success';

export interface DeskFacts {
  property: string | null;
  channel: string | null;
  stay: string | null;
  roomType: string | null;
  ratePlan: string | null;
  confirmation: string | null;
  blockCode: string | null;
  guest: GuestSituation;
}

export type FactId = Exclude<keyof DeskFacts, 'guest'>;

export interface FactField {
  id: FactId | 'guest';
  label: string;
  value: string | null;
  required: boolean;
}

export interface ClassScore {
  id: IncidentClassId;
  name: string;
  points: number;
  signals: string[];
}

export interface TriageResult {
  source: 'work-item' | 'fictional-preview';
  sourceLabel: string;
  truncated: boolean;
  call: CallStrength;
  callLabel: string;
  classId: IncidentClassId | null;
  className: string | null;
  owner: string | null;
  exposure: ExposureId;
  exposureLabel: string;
  exposureShort: string;
  exposureAppearance: LozengeAppearance;
  exposureReason: string;
  scores: ClassScore[];
  facts: FactField[];
  missing: string[];
  playbook: string[];
  questions: string[];
  propertyReply: string;
  shiftNote: string;
  summaryLine: string;
}

export interface SampleIncident {
  id: string;
  title: string;
  summary: string;
  description: string;
  comments?: string[];
}

export interface DeskRow {
  key: string;
  summary: string;
  status: string;
  call: CallStrength;
  callLabel: string;
  className: string | null;
  exposure: ExposureId;
  exposureLabel: string;
  exposureShort: string;
  exposureAppearance: LozengeAppearance;
  summaryLine: string;
  missingCount: number;
  nextCheck: string;
}
