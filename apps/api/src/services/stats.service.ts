import { CACHE_KEYS, cached } from "../infra/cache.js";
import { adminService } from "./admin.service.js";
import { carService } from "./car.service.js";
import { humanService } from "./human.service.js";
import { tokenService } from "./token.service.js";

export interface Stats {
  humans: number;
  cars: number;
  admins: number;
  tokens: number;
}

export function getStats(): Promise<Stats> {
  return cached<Stats>(CACHE_KEYS.stats, 30, async () => {
    const [humans, cars, admins, tokens] = await Promise.all([
      humanService.count(),
      carService.count(),
      adminService.count(),
      tokenService.count(),
    ]);

    return { humans, cars, admins, tokens };
  });
}
