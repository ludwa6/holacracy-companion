import type { Express } from "express";

export function setupAuthRedirect(app: Express) {
  // Redirect old Replit auth endpoints to new simple auth
  app.get("/api/login", (req, res) => {
    res.redirect("/login");
  });
  
  app.get("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destruction error:", err);
      }
      res.redirect("/");
    });
  });
  
  app.get("/api/callback", (req, res) => {
    res.redirect("/login");
  });
}