import {
  Router,
  type RequestHandler,
  type Response,
} from "express";
import passport from "passport";
import { parse } from "../validate.js";
import {
  adminCreateSchema,
  adminLoginSchema,
  adminUpdateSchema,
  carCreateSchema,
  carUpdateSchema,
  humanCreateSchema,
  humanUpdateSchema,
} from "../../schemas/index.js";
import { adminService } from "../../services/admin.service.js";
import { carService } from "../../services/car.service.js";
import { humanService } from "../../services/human.service.js";
import { getStats } from "../../services/stats.service.js";
import { tokenService } from "../../services/token.service.js";
import { upload } from "../middleware/upload.js";
import { requireAdmin } from "../middleware/require-admin.js";
import { HttpError } from "../../errors/http-error.js";

const SESSION_COOKIE = "fyp.sid";

function toPublicUser(user: Express.User): Express.User {
  const { password: _password, ...publicUser } = user as Express.User & {
    password?: string;
  };
  return publicUser;
}

function logInAndRespond(
  req: Express.Request,
  res: Response,
  user: Express.User,
  status = 200,
): void {
  req.logIn(user, (error) => {
    if (error) {
      res.status(500).json({ message: "Could not create session" });
      return;
    }
    res.status(status).json({ user: toPublicUser(user) });
  });
}

export function createAdminRouter(loginLimiter: RequestHandler): Router {
  const router = Router();

  router.get("/session", (req, res) => {
    if (!req.isAuthenticated()) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    res.json({ user: req.user });
  });

  router.post("/login", loginLimiter, (req, res, next) => {
    const input = parse(adminLoginSchema, req.body);
    req.body = input;

    passport.authenticate(
      "local",
      (
        error: Error | null,
        user: Express.User | false | undefined,
        info: { message?: string } | undefined,
      ) => {
        if (error) {
          next(error);
          return;
        }

        if (!user) {
          res.status(401).json({
            message: info?.message ?? "Invalid username or password",
          });
          return;
        }

        logInAndRespond(req, res, user);
      },
    )(req, res, next);
  });

  router.post("/logout", (req, res, next) => {
    req.logOut((error) => {
      if (error) {
        next(error);
        return;
      }

      req.session.destroy((destroyError) => {
        if (destroyError) {
          next(destroyError);
          return;
        }

        res.clearCookie(SESSION_COOKIE);
        res.status(204).end();
      });
    });
  });

  router.post("/register", async (req, res) => {
    const total = await adminService.count();
    if (total > 0) {
      throw new HttpError(403, "Registration is closed");
    }

    const input = parse(adminCreateSchema, req.body);
    const user = await adminService.create(input);
    logInAndRespond(req, res, user, 201);
  });

  router.use(requireAdmin);

  router.get("/stats", async (_req, res) => {
    res.json(await getStats());
  });

  // Humans
  router.get("/humans", async (_req, res) => {
    res.json(await humanService.list());
  });

  router.get("/humans/:id", async (req, res) => {
    res.json(await humanService.getById(String(req.params.id)));
  });

  router.post("/humans", async (req, res) => {
    const input = parse(humanCreateSchema, req.body);
    res.status(201).json(await humanService.create(input));
  });

  router.patch("/humans/:id", async (req, res) => {
    const input = parse(humanUpdateSchema, req.body);
    res.json(await humanService.update(String(req.params.id), input));
  });

  router.delete("/humans/:id", async (req, res) => {
    await humanService.delete(String(req.params.id));
    res.status(204).end();
  });

  // Cars
  router.get("/cars", async (_req, res) => {
    res.json(await carService.list());
  });

  router.get("/cars/:id", async (req, res) => {
    res.json(await carService.getById(String(req.params.id)));
  });

  router.post("/cars", upload.single("image"), async (req, res) => {
    const input = parse(carCreateSchema, req.body);
    const car = await carService.createForAdmin(input, req.file);
    res.status(201).json(car);
  });

  router.patch(
    "/cars/:id",
    upload.single("image"),
    async (req, res) => {
      const input = parse(carUpdateSchema, req.body);
      const car = await carService.updateForAdmin(
        String(req.params.id),
        input,
        req.file,
      );
      res.json(car);
    },
  );

  router.delete("/cars/:id", async (req, res) => {
    await carService.delete(String(req.params.id));
    res.status(204).end();
  });

  // Admins
  router.get("/admins", async (_req, res) => {
    res.json(await adminService.list());
  });

  router.get("/admins/:id", async (req, res) => {
    res.json(await adminService.getById(String(req.params.id)));
  });

  router.post("/admins", async (req, res) => {
    const input = parse(adminCreateSchema, req.body);
    res.status(201).json(await adminService.create(input));
  });

  router.patch("/admins/:id", async (req, res) => {
    const input = parse(adminUpdateSchema, req.body);
    res.json(await adminService.update(String(req.params.id), input));
  });

  router.delete("/admins/:id", async (req, res) => {
    await adminService.delete(String(req.params.id));
    res.status(204).end();
  });

  // Tokens
  router.get("/tokens", async (_req, res) => {
    res.json(await tokenService.list());
  });

  router.delete("/tokens/:id", async (req, res) => {
    await tokenService.delete(String(req.params.id));
    res.status(204).end();
  });

  return router;
}
