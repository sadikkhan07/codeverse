import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 28443;

app.use(express.json());

// API routes
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/users", (req, res) => {
    res.json(["user1", "user2", "user3"]);
});

app.get("/users/:id", (req, res) => {
    res.json({ id: req.params.id, name: `User ${req.params.id}` });
});

app.post("/users", (req, res) => {
    res.status(201).json({ message: "User created successfully", user: req.body });
});

app.put("/users/:id", (req, res) => {
    res.json({ message: `User ${req.params.id} updated successfully`, user: req.body });
});

app.delete("/users/:id", (req, res) => {
    res.json({ message: `User ${req.params.id} deleted successfully` });
});

// Serve static files from dist
app.use(express.static(path.join(__dirname, "dist")));

// SPA fallback: all non-file routes -> index.html
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(port, "0.0.0.0", () => {
    console.log(`Server started on port ${port}`);
});