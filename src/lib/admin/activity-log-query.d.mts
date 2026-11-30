export interface ActivityLogQueryParams {
  readonly skip?: number;
  readonly limit?: number;
  readonly propertyId?: string;
  readonly actorId?: string;
  readonly actorRole?: string;
  readonly action?: string;
}

export function buildActivityLogQuery(query?: ActivityLogQueryParams): string;
