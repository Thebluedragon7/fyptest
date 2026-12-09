import { Router } from "express";
import { upload } from "../middleware/upload.js";
import { parse } from "../validate.js";
import { carCreateSchema, carUpdateSchema } from "../../schemas/index.js";
import { carService } from "../../services/car.service.js";

export const carRouter = Router();

carRouter.get("/", async (req, res) => {
  res.json(await carService.listForHuman(req.human!.id));
});

carRouter.get("/:id", async (req, res) => {
  res.json(await carService.getByIdForHuman(String(req.params.id), req.human!.id));
});

carRouter.post("/", upload.single("image"), async (req, res) => {
  const input = parse(carCreateSchema, req.body);
  const car = await carService.createForHuman(req.human!.id, input, req.file);
  res.status(201).json(car);
});

carRouter.patch("/:id", upload.single("image"), async (req, res) => {
  const input = parse(carUpdateSchema, req.body);
  const car = await carService.updateForHuman(
    String(req.params.id),
    req.human!.id,
    input,
    req.file,
  );
  res.json(car);
});

carRouter.delete("/:id", async (req, res) => {
  await carService.deleteForHuman(String(req.params.id), req.human!.id);
  res.status(204).end();
});
