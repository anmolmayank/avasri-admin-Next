export interface DirectoryQueryInput {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
}

export function buildDirectoryQuery(query?: DirectoryQueryInput): string;
