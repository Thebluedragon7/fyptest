import {
  generateAccessToken,
  generateRefreshToken,
  readJwtUserId,
  verifyRefreshToken,
} from "../auth/jwt.js";
import { verifyPassword } from "../auth/password.js";
import { HttpError } from "../errors/http-error.js";
import { tokenRepository } from "../repositories/token.repository.js";
import { humanService, toPublicHuman } from "./human.service.js";
import type { HumanCreateInput } from "../schemas/index.js";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  async login(email: string, password: string) {
    const human = await humanService.findByEmail(email);

    if (!human) {
      throw new HttpError(401, "Invalid email or password");
    }

    const valid = await verifyPassword(password, human.password);
    if (!valid) {
      throw new HttpError(401, "Invalid email or password");
    }

    const tokens: AuthTokens = {
      accessToken: generateAccessToken({ id: human.id }),
      refreshToken: generateRefreshToken({ id: human.id }),
    };

    await tokenRepository.upsertForHuman(human.id, tokens.refreshToken);

    return {
      ...tokens,
      human: toPublicHuman(human),
    };
  },

  register(input: HumanCreateInput) {
    return humanService.create(input);
  },

  async refresh(refreshToken: string) {
    const stored = await tokenRepository.findByRefreshToken(refreshToken);
    if (!stored) {
      throw new HttpError(401, "Invalid refresh token");
    }

    let userId: string | null = null;
    try {
      userId = readJwtUserId(verifyRefreshToken(refreshToken));
    } catch {
      throw new HttpError(401, "Invalid refresh token");
    }

    if (!userId) {
      throw new HttpError(401, "Invalid refresh token");
    }

    return {
      accessToken: generateAccessToken({ id: userId }),
    };
  },

  async logout(refreshToken: string) {
    await tokenRepository.deleteByRefreshToken(refreshToken);
  },
};
