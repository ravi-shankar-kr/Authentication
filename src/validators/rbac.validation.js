import { z } from "zod";

export const createRoleSchema = z.object({ body: z.object({ name: z.string().min(2), key: z.string().min(2), description: z.string().optional() }) });
export const updateRoleSchema = z.object({ body: z.object({ name: z.string().min(2).optional(), description: z.string().optional(), isActive: z.boolean().optional() }) });
export const createPermissionSchema = z.object({ body: z.object({ key: z.string().min(3), module: z.string().min(2), action: z.string().min(2), description: z.string().optional() }) });
export const assignPermissionsSchema = z.object({ body: z.object({ permissionIds: z.array(z.string()).default([]) }) });
