import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { adminRepository } from "../repositories/admin.repository.js";
import { verifyPassword } from "./password.js";

let configured = false;

export function configurePassport(): void {
  if (configured) {
    return;
  }
  configured = true;

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const admin = await adminRepository.findByUsername(username);
        if (!admin) {
          return done(null, false, {
            message: "Invalid username or password",
          });
        }

        const valid = await verifyPassword(password, admin.password);
        if (!valid) {
          return done(null, false, {
            message: "Invalid username or password",
          });
        }

        return done(null, admin);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const admin = await adminRepository.findById(String(id));
      if (!admin) {
        done(null, false);
        return;
      }

      const { password: _password, ...publicAdmin } = admin;
      done(null, publicAdmin);
    } catch (error) {
      done(error);
    }
  });
}
