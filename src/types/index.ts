export type PositionCategory = 
  | 'GK' 
  | 'CB' | 'LB' | 'RB' | 'LWB' | 'RWB'
  | 'DM' | 'CM' | 'LM' | 'RM' | 'AMC' | 'AML' | 'AMR'
  | 'ST' | 'CF' | 'LW' | 'RW';

export type AvailabilityStatus = 'AVAILABLE' | 'DOUBTFUL' | 'INJURED' | 'SUSPENDED';

export type FitRating = 5 | 4 | 3 | 2 | 1;

export interface InjuryDetail {
  reason: string;
  startDate?: string;
  expectedReturnDate?: string;
  type: 'INJURY' | 'SUSPENSION' | 'DOUBTFUL' | 'UNAVAILABLE';
  source: string;
  lastUpdated: string;
}

export interface Player {
  id: number;
  name: string;
  number?: number;
  photo?: string;
  primaryPosition: PositionCategory;
  secondaryPositions: PositionCategory[];
  availability: AvailabilityStatus;
  injuryDetail?: InjuryDetail;
  matchSpecificUnavailable?: boolean;
  matchUnavailableReason?: string;
  marketValue?: string;
  marketValueEur?: number;
}

export interface PlayerPositionFit {
  player: Player;
  fitRating: FitRating;
  fitLabel: string;
  isPositionCompatible: boolean;
}

export interface SlotCoordinate {
  id: string;
  label: PositionCategory;
  x: number;
  y: number;
  xPercentage?: number;
  yPercentage?: number;
}

export type FormationKey = '4-3-3' | '4-2-3-1' | '4-4-2' | '4-1-4-1' | '3-5-2' | '3-4-3' | '5-3-2' | '5-4-1';

export interface FormationConfig {
  key: FormationKey;
  name: string;
  slots: SlotCoordinate[];
}

export interface Fixture {
  id: number | string;
  homeTeam: string;
  awayTeam: string;
  opponent: {
    id: number;
    name: string;
    logo: string;
  };
  opponentLogo: string;
  dateIso: string;
  formattedDate: string;
  competition: string;
  homeOrAway: 'HOME' | 'AWAY';
  venue: string;
  source: string;
  sourceUrl: string;
}

export interface CacheMetadata {
  status: 'LIVE_API' | 'CACHE' | 'NO_DATA';
  lastUpdated: string;
  lastUpdatedFormatted: string;
  isStale: boolean;
  nextMatchDateIso?: string;
  message?: string;
}

export interface SquadApiResponse {
  metadata: CacheMetadata;
  fixture: Fixture | null;
  next5Fixtures: Fixture[];
  players: Player[];
  summary: {
    total: number;
    available: number;
    doubtful: number;
    injured: number;
    suspended: number;
  };
}

export interface PositionFitScore {
  score: number;
  tier: 'BEST' | 'GOOD' | 'OK' | 'POOR';
  stars: number;
  isPrimary: boolean;
  isSecondary: boolean;
  notes: string;
}
