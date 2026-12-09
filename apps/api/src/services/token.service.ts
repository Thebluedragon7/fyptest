import { HttpError } from "../errors/http-error.js";
import { invalidateCache, CACHE_KEYS } from "../infra/cache.js";
import { tokenRepository } from "../repositories/token.repository.js";

export const tokenService = {
  async list() {
    const tokens = await tokenRepository.findAll();
    return tokens.map(({ refreshToken: _refreshToken, human, ...token }) => {
      if (!human) {
        return { ...token, human: null };
      }
      const { password: _password, ...publicHuman } = human;
      return { ...token, human: publicHuman };
    });
  },

  async delete(id: string) {
    const existing = await tokenRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Token not found");
    }

    await tokenRepository.deleteById(id);
    await invalidateCache(CACHE_KEYS.stats);
  },

  count() {
    return tokenRepository.count();
  },
};
