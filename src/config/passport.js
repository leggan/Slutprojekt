import bcrypt from "bcryptjs";

import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";

// inloggning med email + lösenord
passport.use(
  new LocalStrategy(
    { 
        usernameField: "email",
        passwordField: "password" 
    },
    async (email, password, done) => {
      try {
        const user = await db
          .select()
          .from(users)
          .where(eq(users.email, email));

        if (user.length === 0) {
          return done(null, false, { message: "Fel email eller lösenord" });
        }

        const foundUser = user[0];

        // jämför hashat lösenord
        const isMatch = await bcrypt.compare(password, foundUser.password);

        if (!isMatch) {
          return done(null, false, { message: "Fel email eller lösenord" });
        }

        return done(null, foundUser);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);

// sparar bara id i session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// hämtar hela användaren igen vid varje request
passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.select().from(users).where(eq(users.id, id));

    done(null, user[0]);
  } catch (error) {
    done(error);
  }
});

export default passport;
