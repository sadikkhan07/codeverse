import express from "express";

const app = express();
const port = 28443;

app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.get("/users", (req, res) => {
    res.send(["user1", "user2", "user3"]);
});

app.get("/users/:id", (req, res) => {
    res.send(`User ${req.params.id}`);
});

app.post("/users", (req, res) => {
    res.send("User created successfully");
});

app.put("/users/:id", (req, res) => {
    res.send(`User ${req.params.id} updated successfully`);
});

app.delete("/users/:id", (req, res) => {
    res.send(`User ${req.params.id} deleted successfully`);
});

app.listen(port, "0.0.0.0", () => {
    console.log(`Server started on port ${port}`);
});