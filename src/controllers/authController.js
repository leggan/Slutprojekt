import bcrypt from "bcryptjs";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";

// visar inloggningssidan
export const showLoginPage = (req, res) => {
  res.render("login", {
    error: req.query.error,
    success: req.query.success
  });
};

// loggar ut och rensar session
export const logoutUser = (req, res) => {
  req.logout(() => {
    req.session.destroy(() => {
      res.redirect("/");
    });
  });
};

export const registerUser = async (req, res) => {
  const { firstName, lastName, email, phoneNumber, password } = req.body;

  // kollar att allt finns med
  if (!firstName || !lastName || !email || !phoneNumber || !password) {
    return res.redirect("/register?error=Alla+fält+är+obligatoriska");
  }

  try {
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existingUser.length > 0) {
      return res.redirect("/register?error=Email+används+redan");
    }

    // hashar lösenordet innan det sparas
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.insert(users).values({
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone_number: phoneNumber,
      password: hashedPassword,
    });

    return res.redirect("/login?success=1");
  } catch (error) {
    console.error("registerUser error:", error);
    return res.redirect("/register?error=Registreringen+misslyckades");
  }
};

export const showRegisterPage = (req, res) => {
    res.render("register", {
        error: req.query.error,
        success: req.query.success
    })
}
