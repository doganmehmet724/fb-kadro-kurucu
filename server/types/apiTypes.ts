export type PositionCategory = 
  | 'GK' 
  | 'CB' | 'LB' | 'RB' | 'LWB' | 'RWB'
  | 'DM' | 'CM' | 'LM' | 'RM' | 'AMC' | 'AML' | 'AMR'
  | 'ST' | 'CF' | 'LW' | 'RW';

export type AvailabilityStatus = 'AVAILABLE' | 'DOUBTFUL' | 'INJURED' | 'SUSPENDED';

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
