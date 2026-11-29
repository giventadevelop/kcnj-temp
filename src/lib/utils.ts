import { customAlphabet } from "nanoid";
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { getAppUrl } from "@/lib/env"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const nanoid = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789");

export function absoluteUrl(path: string) {
  return `${getAppUrl()}${path}`;
}

/**
 * Check if a user role string represents an admin-level role.
 * Accepts both 'ADMIN' and 'SUPER_ADMIN'.
 */
export function isAdminRole(role: string | null | undefined): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
}

type ProfileRoles = { userRole?: string | null; userRoles?: string[] | null } | null | undefined;

/**
 * Every role a profile holds. The backend returns userRoles (all roles, primary first);
 * older responses only have userRole, which is then the single role.
 */
export function rolesOfProfile(profile: ProfileRoles): string[] {
  const roles = new Set<string>();
  if (profile?.userRole) roles.add(profile.userRole);
  for (const role of profile?.userRoles ?? []) if (role) roles.add(role);
  return Array.from(roles);
}

/** True when the profile holds this role, as its primary role or an extra one. */
export function hasRole(profile: ProfileRoles, role: string): boolean {
  return rolesOfProfile(profile).includes(role);
}

/** True when the profile holds any of these roles. */
export function hasAnyRole(profile: ProfileRoles, roles: readonly string[]): boolean {
  const held = rolesOfProfile(profile);
  return roles.some((role) => held.includes(role));
}

/** True when any of the profile's roles is ADMIN or SUPER_ADMIN. */
export function profileHasAdminRole(profile: ProfileRoles): boolean {
  return rolesOfProfile(profile).some((role) => isAdminRole(role));
}

/** Gas station module: tenant owner / gas admin roles (all locations). */
export function isGasStationTenantAdminRole(role: string | null | undefined): boolean {
  if (!role) return false;
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'GAS_STATION_ADMIN';
}