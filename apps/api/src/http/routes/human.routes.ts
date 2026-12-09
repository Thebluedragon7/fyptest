import { Router, type RequestHandler } from "express";
import { parse } from "../validate.js";
import { humanCreateSchema, humanUpdateSchema } from "../../schemas/index.js";
import { humanService } from "../../services/human.service.js";

export const humanRouter = Router();

const requireSelf: RequestHandler = (req, res, next) => {
  if (req.human?.id !== String(req.params.id)) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  next();
};

humanRouter.get("/", async (req, res) => {
  res.json([await humanService.getById(req.human!.id)]);
});

humanRouter.get("/:id", requireSelf, async (req, res) => {
  res.json(await humanService.getById(String(req.params.id)));
});

humanRouter.post("/", async (req, res) => {
  const input = parse(humanCreateSchema, req.body);
  res.status(201).json(await humanService.create(input));
});

humanRouter.patch("/:id", requireSelf, async (req, res) => {
  const input = parse(humanUpdateSchema, req.body);
  res.json(await humanService.update(String(req.params.id), input));
});

humanRouter.delete("/:id", requireSelf, async (req, res) => {
  await humanService.delete(String(req.params.id));
  res.status(204).end();
});
