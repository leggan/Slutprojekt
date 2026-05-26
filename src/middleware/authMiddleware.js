// skickar till login om man inte e inloggad
export const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next()
    }
    return res.redirect("/login?error=Du+måste+logga+in")
}

// bara admin får gå vidare
export const isAdmin = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect("/login?error=Du+måste+logga+in")
    }
    if (req.user.role === "admin") {
        return next()
    }
    return res.redirect("/?error=Ingen+behörighet")
}

// bara personalrollen
export const isStaff = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect("/login?error=Du+måste+logga+in")
    }
    if (req.user.role === "staff") {
        return next()
    }
    return res.redirect("/?error=Ingen+behörighet")
}
