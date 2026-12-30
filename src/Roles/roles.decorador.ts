import { Reflector } from '@nestjs/core';

/** Unión de los roles válidos del sistema. */
export type Role = 'Conductor' | 'Admin' | 'Superadmin';

/**
 * Decorador @Roles(...) que marca los roles permitidos en un controlador o
 * handler; RolesGuard lo lee vía Reflector para autorizar la petición.
 */
export const Roles = Reflector.createDecorator<Role[]>();

/**
 * Roles que puede tener una cuenta. Un usuario con un rol fuera de esta lista
 * (p.ej. "user") no puede autenticarse: no se le firma token.
 */
export const ROLES_VALIDOS: Role[] = ['Conductor', 'Admin', 'Superadmin'];

/**
 * Devuelve el rol canonico (con mayusculas correctas) o null si no es valido.
 * La comparacion ignora mayusculas y espacios para tolerar datos historicos
 * como "conductor" o "admin".
 */
export function normalizarRol(rol: string | null | undefined): Role | null {
  if (typeof rol !== 'string') return null;
  const buscado = rol.trim().toLowerCase();
  return (
    ROLES_VALIDOS.find((valido) => valido.toLowerCase() === buscado) ?? null
  );
}

/** true si el rol del usuario es uno de los permitidos. */
export function esRolValido(rol: string | null | undefined): rol is Role {
  return normalizarRol(rol) !== null;
}
