import { HttpError } from "../errors/http-error.js";
import { invalidateCache, CACHE_KEYS } from "../infra/cache.js";
import { deleteUploadedFile } from "../infra/files.js";
import { carRepository } from "../repositories/car.repository.js";
import type { CarCreateInput, CarUpdateInput } from "../schemas/index.js";
import type { Car, Human } from "../db/schema.js";

type CarWithHuman = Car & { human?: Human | null };

function toPublicCar<T extends CarWithHuman>(car: T) {
  if (!car.human) {
    return car;
  }

  const { password: _password, ...human } = car.human;
  return { ...car, human };
}

function publicCars<T extends CarWithHuman>(cars: T[]) {
  return cars.map(toPublicCar);
}

function imagePath(file: Express.Multer.File | undefined): string | undefined {
  return file ? `/uploads/${file.filename}` : undefined;
}

export const carService = {
  async list() {
    return publicCars(await carRepository.findAll());
  },

  async listForHuman(humanId: string) {
    return publicCars(await carRepository.findByHumanId(humanId));
  },

  async getById(id: string) {
    const car = await carRepository.findById(id);
    if (!car) {
      throw new HttpError(404, "Car not found");
    }
    return toPublicCar(car);
  },

  async getByIdForHuman(id: string, humanId: string) {
    const car = await carRepository.findByIdForHuman(id, humanId);
    if (!car) {
      throw new HttpError(404, "Car not found");
    }
    return toPublicCar(car);
  },

  async createForAdmin(
    input: CarCreateInput,
    file: Express.Multer.File | undefined,
  ) {
    const image = imagePath(file);
    if (!image) {
      throw new HttpError(400, "Car image is required");
    }

    const car = await carRepository.create({
      name: input.name,
      model: input.model,
      image,
      humanId: input.humanId,
    });

    if (!car) {
      throw new HttpError(500, "Could not create car");
    }

    await invalidateCache(CACHE_KEYS.stats);
    return toPublicCar(car);
  },

  createForHuman(
    humanId: string,
    input: CarCreateInput,
    file: Express.Multer.File | undefined,
  ) {
    return carService.createForAdmin({ ...input, humanId }, file);
  },

  async updateForAdmin(
    id: string,
    input: CarUpdateInput,
    file: Express.Multer.File | undefined,
  ) {
    const existing = await carRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Car not found");
    }

    const image = imagePath(file);

    const car = await carRepository.update(id, {
      ...(input.name === undefined ? {} : { name: input.name }),
      ...(input.model === undefined ? {} : { model: input.model }),
      ...(input.humanId === undefined ? {} : { humanId: input.humanId }),
      ...(image === undefined ? {} : { image }),
    });

    if (!car) {
      throw new HttpError(500, "Could not update car");
    }

    if (image) {
      await deleteUploadedFile(existing.image);
    }

    await invalidateCache(CACHE_KEYS.stats);
    return toPublicCar(car);
  },

  async updateForHuman(
    id: string,
    humanId: string,
    input: CarUpdateInput,
    file: Express.Multer.File | undefined,
  ) {
    await carService.getByIdForHuman(id, humanId);
    return carService.updateForAdmin(id, { ...input, humanId }, file);
  },

  async delete(id: string) {
    const existing = await carRepository.findById(id);
    if (!existing) {
      throw new HttpError(404, "Car not found");
    }

    await carRepository.delete(id);
    await deleteUploadedFile(existing.image);
    await invalidateCache(CACHE_KEYS.stats);
  },

  async deleteForHuman(id: string, humanId: string) {
    await carService.getByIdForHuman(id, humanId);
    await carService.delete(id);
  },

  count() {
    return carRepository.count();
  },
};
