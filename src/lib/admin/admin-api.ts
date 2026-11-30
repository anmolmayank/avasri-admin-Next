import { apiRequest } from "@/lib/api/api-client";
import { buildDirectoryQuery } from "./directory-query.mjs";
import { buildActivityLogQuery } from "./activity-log-query.mjs";

export type AccountStatus = "pending" | "active" | "disabled";
export type OnboardingStatus = "pending_activation" | "active" | "suspended";
export type MembershipStatus = "pending" | "active" | "revoked";

export interface AdminOwner {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly accountStatus: AccountStatus;
  readonly platformRole: string | null;
}

export interface AdminProperty {
  readonly _id: string;
  readonly name: string;
  readonly address: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface OwnerPropertyMembership {
  readonly membershipId: string;
  readonly status: MembershipStatus;
  readonly property: AdminProperty | null;
  readonly createdAt?: string;
}

export interface OwnerDirectoryItem {
  readonly owner: AdminOwner;
  readonly onboardingStatus: OnboardingStatus;
  readonly properties: readonly OwnerPropertyMembership[];
  readonly createdAt: string;
}

export interface PropertyDirectoryOwner {
  readonly _id: string;
  readonly name: string;
  readonly email: string;
  readonly accountStatus: AccountStatus;
  readonly platformRole?: string | null;
}

export interface PropertyDirectoryMembership {
  readonly membershipId: string;
  readonly status: MembershipStatus;
  readonly owner: PropertyDirectoryOwner | null;
}

export interface PropertyDirectoryItem {
  readonly property: AdminProperty;
  readonly owners: readonly PropertyDirectoryMembership[];
}

export interface AdminPage<TItem> {
  readonly items: readonly TItem[];
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface DirectoryQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
}

export interface ActivationCredential {
  readonly required: true;
  readonly temporaryPassword: string;
  readonly expiresAt: string;
}

export interface OwnerProvisionResult {
  readonly owner: AdminOwner;
  readonly onboarding: {
    readonly status: "pending_activation";
    readonly membershipIds: readonly string[];
  };
  readonly property?: {
    readonly id: string;
    readonly name: string;
    readonly address: string;
  };
  readonly membership?: {
    readonly id: string;
    readonly role: "owner";
    readonly status: "pending";
  };
  readonly activation: ActivationCredential;
}

export interface ReissueCredentialResult {
  readonly owner: AdminOwner;
  readonly activation: ActivationCredential;
}

export interface OwnerDetailsResult {
  readonly owner: AdminOwner;
  readonly onboardingStatus: OnboardingStatus;
  readonly properties: readonly OwnerPropertyMembership[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PropertyDetailsResult {
  readonly property: AdminProperty;
  readonly owners: readonly {
    readonly membershipId: string;
    readonly status: MembershipStatus;
    readonly user: PropertyDirectoryOwner | null;
  }[];
}

export async function listAdminOwners(query: DirectoryQuery = {}) {
  const response = await apiRequest<AdminPage<OwnerDirectoryItem>>(
    `/admin/owners?${buildDirectoryQuery(query)}`,
    { method: "GET" },
  );
  return response.data;
}

export async function getAdminOwner(ownerId: string) {
  const response = await apiRequest<OwnerDetailsResult>(`/admin/owners/${ownerId}`, {
    method: "GET",
  });
  return response.data;
}

export async function createAdminOwner(input: { name: string; email: string }) {
  const response = await apiRequest<OwnerProvisionResult>("/admin/owners", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response;
}

export async function createAdminOwnerWithProperty(input: {
  owner: { name: string; email: string };
  property: { name: string; address?: string };
}) {
  const response = await apiRequest<OwnerProvisionResult>("/admin/onboarding/owner-with-property", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response;
}

export async function reissueOwnerCredential(ownerId: string) {
  const response = await apiRequest<ReissueCredentialResult>(
    `/admin/owners/${ownerId}/activation-credential`,
    { method: "POST" },
  );
  return response;
}

export async function listAdminProperties(query: DirectoryQuery = {}) {
  const response = await apiRequest<AdminPage<PropertyDirectoryItem>>(
    `/admin/properties?${buildDirectoryQuery(query)}`,
    { method: "GET" },
  );
  return response.data;
}

export async function getAdminProperty(propertyId: string) {
  const response = await apiRequest<PropertyDetailsResult>(`/admin/properties/${propertyId}`, {
    method: "GET",
  });
  return response.data;
}

export async function createPropertyForOwner(input: {
  name: string;
  address?: string;
  ownerId: string;
}) {
  const response = await apiRequest<{
    property: { id: string; name: string; address: string };
    owner: AdminOwner;
    membership: { id: string; role: "owner"; status: MembershipStatus };
  }>("/admin/properties", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

export async function assignOwnerToProperty(propertyId: string, ownerId: string) {
  const response = await apiRequest<{ ownerId: string; propertyId: string; membershipId: string }>(
    `/admin/properties/${propertyId}/owners`,
    {
      method: "POST",
      body: JSON.stringify({ ownerId }),
    },
  );
  return response.data;
}


/** Roles recorded by the API when an immutable audit event is written. */
export type ActivityActorRole = "platform_admin" | "owner" | "tenant" | "unassigned";

/** Exact Activity Log response returned by the Node API's Admin audit routes. */
export interface AdminActivityLog {
  readonly id: string;
  readonly property_id: string | null;
  readonly actor_id: string;
  readonly actor_role: ActivityActorRole;
  readonly action: string;
  readonly description: string;
  readonly target_type: string | null;
  readonly target_id: string | null;
  readonly created_at: string;
}

export interface AdminActivityLogPage {
  readonly items: readonly AdminActivityLog[];
  readonly total: number;
}

export interface AdminActivityLogQuery {
  readonly skip?: number;
  readonly limit?: number;
  readonly propertyId?: string;
  readonly actorId?: string;
  readonly actorRole?: ActivityActorRole;
  readonly action?: string;
}

/**
 * Read platform-wide audit events. These endpoints require the dedicated
 * Platform Admin token; no X-Property-Id header is sent by this application.
 */
export async function listAdminActivityLogs(query: AdminActivityLogQuery = {}) {
  const response = await apiRequest<AdminActivityLogPage>(
    `/admin/activity-logs?${buildActivityLogQuery(query)}`,
    { method: "GET" },
  );
  return response.data;
}

/** Retrieve one immutable audit event for the Admin detail dialog. */
export async function getAdminActivityLog(activityId: string) {
  const response = await apiRequest<AdminActivityLog>(
    `/admin/activity-logs/${encodeURIComponent(activityId)}`,
    { method: "GET" },
  );
  return response.data;
}
