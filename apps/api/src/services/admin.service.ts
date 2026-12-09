import type { Admin } from "../db/schema.js";
import { hashPassword } from "../auth/password.js";
import { HttpError } from "../errors/http-error.js";
import { invalidateCache, CACHE_KEYS } from "../infra/cache.js";
import { adminRepository } from "../repositories/admin.repository.js";
import type {
  AdminCreateInput,
  AdminUpdateInput,
} from "../schemas/index.js";

export type PublicAdmin = Omit<Admin, "password">;

export function toPublicAdmin(admin: Admin): PublicAdmin {
  const { password: _password, ...rest } = admin;
  return rest;
}

export const adminService = {
  async list() {
    const admins = await adminRepository.findAll();
    return admins.map(toPublicAdmin);
  },

  async getById(id: string) {
    const admin = await adminRepository.findById(id);
    if (!admin) {
      throw new HttpError(404, "Admin not found");
    }
    return toPublicAdmin(admin);
  },

  findByUsername(username: string) {
    return adminRepository.findByUsername(username);
  },

  async create(input: AdminCreateInput) {
    const admin = await adminRepository.create({
      firstName: input.firstName,
      lastName: input.lastName,
      username: input.username,
      password: await hashPassword(input.password),
    });

    if (!admin) {
      throw new HttpError(500, "Could not create admin");
    }

    await invalidateCache(CACHE_KEYS.stats);
    return toPublicAdmin(admin);
  },

  async update(id: string, input: AdminUpdateInput) {
    const existing = await adminRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Admin not found");
    }

    const password = input.password
      ? await hashPassword(input.password)
      : undefined;

    const admin = await adminRepository.update(id, {
      ...(input.firstName === undefined
        ? {}
        : { firstName: input.firstName }),
      ...(input.lastName === undefined ? {} : { lastName: input.lastName }),
      ...(input.username === undefined ? {} : { username: input.username }),
      ...(password === undefined ? {} : { password }),
    });

    if (!admin) {
      throw new HttpError(500, "Could not update admin");
    }

    await invalidateCache(CACHE_KEYS.stats);
    return toPublicAdmin(admin);
  },

  async delete(id: string) {
    const existing = await adminRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Admin not found");
    }

    const total = await adminRepository.count();
    if (total <= 1) {
      throw new HttpError(400, "Cannot delete the last admin");
    }

    await adminRepository.delete(id);
    await invalidateCache(CACHE_KEYS.stats);
  },

  count() {
    return adminRepository.count();
  },
};
