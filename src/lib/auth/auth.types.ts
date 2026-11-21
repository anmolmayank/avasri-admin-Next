/** The Admin application accepts only this global platform role. */
export type PlatformRole = "platform_admin";
export type AccountStatus = "pending" | "active" | "disabled";

/** Minimal safe identity returned by the dedicated Admin authentication endpoints. */
export interface AdminIdentity {
  readonly _id: string;
  readonly name: string;
  readonly email: string;
  readonly accountStatus: AccountStatus;
  readonly platformRole: PlatformRole;
}

export interface AdminLoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface AdminLoginData {
  readonly user: AdminIdentity;
  readonly accessToken: string;
}

/** Defense in depth for UI state; the Express API remains the authorization boundary. */
export function isPlatformAdmin(user: AdminIdentity | null): user is AdminIdentity {
  return Boolean(
    user &&
    user.accountStatus === "active" &&
    user.platformRole === "platform_admin",
  );
}
