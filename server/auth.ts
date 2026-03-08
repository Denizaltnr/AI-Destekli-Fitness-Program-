import bcrypt from "bcryptjs";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { registerSchema, loginSchema } from "@shared/schema";
import { z } from "zod";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Local Strategy for email/password
  passport.use(
    new LocalStrategy(
      {
        usernameField: "email",
        passwordField: "password",
      },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email.toLowerCase());
          
          if (!user) {
            return done(null, false, { message: "Bu e-posta adresi kayıtlı değil" });
          }

          if (!user.passwordHash) {
            return done(null, false, { message: "Bu hesap Google ile kayıt olmuş. Lütfen Google ile giriş yapın." });
          }

          const isValid = await verifyPassword(password, user.passwordHash);
          if (!isValid) {
            return done(null, false, { message: "Şifre hatalı" });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user: any, cb) => cb(null, user.id));
  passport.deserializeUser(async (id: string, cb) => {
    try {
      const user = await storage.getUser(id);
      cb(null, user || null);
    } catch (error) {
      cb(error);
    }
  });

  // Register endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);

      // Check if email already exists
      const existingUser = await storage.getUserByEmail(validatedData.email.toLowerCase());
      if (existingUser) {
        return res.status(400).json({ error: "Bu e-posta adresi zaten kayıtlı" });
      }

      // Hash password
      const passwordHash = await hashPassword(validatedData.password);

      // Create user
      const user = await storage.createUser({
        email: validatedData.email.toLowerCase(),
        passwordHash,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        authProvider: "local",
        emailVerified: false,
      });

      // Log the user in
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Giriş yapılamadı" });
        }
        return res.status(201).json({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Geçersiz bilgiler", 
          details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
        });
      }
      console.error("Registration error:", error);
      return res.status(500).json({ error: "Kayıt işlemi başarısız oldu" });
    }
  });

  // Login endpoint
  app.post("/api/auth/login", (req, res, next) => {
    try {
      loginSchema.parse(req.body);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Geçersiz bilgiler", 
          details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
        });
      }
    }

    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ error: "Giriş başarısız" });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || "Geçersiz kimlik bilgileri" });
      }
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Giriş yapılamadı" });
        }
        return res.json({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        });
      });
    })(req, res, next);
  });

  // Google OAuth callback handler (for frontend initiated OAuth)
  app.post("/api/auth/google", async (req, res) => {
    try {
      const { credential, clientId } = req.body;

      if (!credential) {
        return res.status(400).json({ error: "Google credential gerekli" });
      }

      // Decode the JWT token from Google
      const payload = JSON.parse(
        Buffer.from(credential.split('.')[1], 'base64').toString()
      );

      const { sub: googleId, email, given_name, family_name, picture } = payload;

      if (!email) {
        return res.status(400).json({ error: "E-posta adresi alınamadı" });
      }

      // Check if user exists by Google ID
      let user = await storage.getUserByGoogleId(googleId);

      if (!user) {
        // Check if user exists by email
        user = await storage.getUserByEmail(email.toLowerCase());

        if (user) {
          // Link Google account to existing user
          await storage.upsertUser({
            ...user,
            googleId,
            profileImageUrl: picture || user.profileImageUrl,
            authProvider: user.authProvider === 'local' ? 'local' : 'google',
          });
          user = await storage.getUser(user.id);
        } else {
          // Create new user
          user = await storage.createUser({
            email: email.toLowerCase(),
            googleId,
            firstName: given_name || "",
            lastName: family_name || "",
            profileImageUrl: picture,
            authProvider: "google",
            emailVerified: true,
          });
        }
      }

      if (!user) {
        return res.status(500).json({ error: "Kullanıcı oluşturulamadı" });
      }

      // Log the user in
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Giriş yapılamadı" });
        }
        return res.json({
          id: user!.id,
          email: user!.email,
          firstName: user!.firstName,
          lastName: user!.lastName,
          profileImageUrl: user!.profileImageUrl,
        });
      });
    } catch (error) {
      console.error("Google auth error:", error);
      return res.status(500).json({ error: "Google ile giriş başarısız" });
    }
  });

  // Get current user
  app.get("/api/auth/user", (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = req.user as any;
    return res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
    });
  });

  // Logout endpoint
  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: "Çıkış yapılamadı" });
      }
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ error: "Oturum sonlandırılamadı" });
        }
        res.clearCookie("connect.sid");
        return res.json({ success: true });
      });
    });
  });

  // Legacy logout endpoint (GET for backwards compatibility)
  app.get("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.redirect("/");
      }
      req.session.destroy((err) => {
        res.clearCookie("connect.sid");
        return res.redirect("/");
      });
    });
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated() && req.user) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};
