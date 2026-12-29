import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 28443;

app.use(express.json());

const ok = (res, data) => res.json({ success: true, data });
const notFound = (res) => res.status(404).json({ success: false, message: "Not found" });

// Health
app.get("/api/health", (req, res) => ok(res, { status: "ok" }));

// Users
app.get("/api/users", (req, res) => ok(res, ["user1", "user2", "user3"]));
app.get("/api/users/:id", (req, res) => ok(res, { id: req.params.id, name: `User ${req.params.id}` }));
app.post("/api/users", (req, res) => res.status(201).json({ success: true, message: "User created", user: req.body }));
app.put("/api/users/:id", (req, res) => ok(res, { message: `User ${req.params.id} updated`, user: req.body }));
app.delete("/api/users/:id", (req, res) => ok(res, { message: `User ${req.params.id} deleted` }));

// Page-level API routes
const pages = [
  "landing", "dashboard", "main-courses", "learning-paths", "learning-hub",
  "external-courses", "practice-center", "projects", "mcq-arena", "challenges",
  "leaderboard", "ai-mentor", "messages", "parties", "voice-room", "code-coins",
  "store", "achievements", "profile", "progress", "settings",
];

for (const p of pages) {
  app.get(`/api/${p}`, (req, res) => ok(res, { page: p, items: [] }));
  app.get(`/api/${p}/:id`, (req, res) => ok(res, { page: p, id: req.params.id }));
  app.post(`/api/${p}`, (req, res) => res.status(201).json({ success: true, page: p, created: req.body }));
  app.put(`/api/${p}/:id`, (req, res) => ok(res, { page: p, id: req.params.id, updated: req.body }));
  app.delete(`/api/${p}/:id`, (req, res) => ok(res, { page: p, id: req.params.id, deleted: true }));
}

// Serve static files from dist
app.use(express.static(path.join(__dirname, "dist")));

// SPA fallback
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server started on port ${port}`);
});