import type { Car, Human } from "../db/schema.js";
import { HttpError } from "../errors/http-error.js";
import { invalidateCache, CACHE_KEYS } from "../infra/cache.js";
import { hashPassword } from "../auth/password.js";
import { humanRepository } from "../repositories/human.repository.js";
import { tokenRepository } from "../repositories/token.repository.js";
import type {
  HumanCreateInput,
  HumanUpdateInput,
} from "../schemas/index.js";

export type HumanWithCars = Human & { cars: Car[] };

export type PublicHuman<T extends { password: string }> = Omit<T, "password">;

export function toPublicHuman<T extends { password: string }>(
  human: T,
): PublicHuman<T> {
  const { password: _password, ...rest } = human;
  return rest;
}

export const humanService = {
  async list() {
    const humans = await humanRepository.findAll();
    return humans.map(toPublicHuman);
  },

  async getById(id: string) {
    const human = await humanRepository.findById(id);
    if (!human) {
      throw new HttpError(404, "Human not found");
    }
    return toPublicHuman(human);
  },

  async findByEmail(email: string) {
    return humanRepository.findByEmail(email);
  },

  async create(input: HumanCreateInput) {
    const human = await humanRepository.create({
      name: input.name,
      age: input.age,
      email: input.email,
      phone: input.phone,
      verified: input.verified,
      password: await hashPassword(input.password),
    });

    if (!human) {
      throw new HttpError(500, "Could not create human");
    }

    await invalidateCache(CACHE_KEYS.stats);
    return toPublicHuman(human);
  },

  async update(id: string, input: HumanUpdateInput) {
    const existing = await humanRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Human not found");
    }

    const password = input.password
      ? await hashPassword(input.password)
      : undefined;

    const human = await humanRepository.update(id, {
      ...(input.name === undefined ? {} : { name: input.name }),
      ...(input.age === undefined ? {} : { age: input.age }),
      ...(input.email === undefined ? {} : { email: input.email }),
      ...(input.phone === undefined ? {} : { phone: input.phone }),
      ...(input.verified === undefined ? {} : { verified: input.verified }),
      ...(password === undefined ? {} : { password }),
    });

    if (!human) {
      throw new HttpError(500, "Could not update human");
    }

    await invalidateCache(CACHE_KEYS.stats);
    return toPublicHuman(human);
  },

  async delete(id: string) {
    const existing = await humanRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Human not found");
    }

    await tokenRepository.deleteByHumanId(id);
    await humanRepository.delete(id);
    await invalidateCache(CACHE_KEYS.stats);
  },

  count() {
    return humanRepository.count();
  },
};
