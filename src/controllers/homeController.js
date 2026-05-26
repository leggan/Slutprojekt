// bara startsidan inget avancerat
export const homePage = (req, res) => {
    res.render("home", {user: req.user})
}
