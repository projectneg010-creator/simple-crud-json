const express = require("express");
const bodyParser = require("body-parser");
const methodOverride = require("method-override");
const fs = require("fs");
const path = require("path");

const app = express();
const dbPath = path.join(__dirname, "data", "items.json");

// Middleware
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// Helper functions
function readItems() {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
}

function writeItems(items) {
    fs.writeFileSync(dbPath, JSON.stringify(items, null, 2));
}

// Routes
app.get("/", (req, res) => {
    const items = readItems();
    res.render("index", { items });
});

app.get("/new", (req, res) => {
    res.render("new");
});

app.post("/", (req, res) => {
    const items = readItems();
    const newItem = {
        id: Date.now().toString(),
        name: req.body.item.name,
        description: req.body.item.description
    };
    items.push(newItem);
    writeItems(items);
    res.redirect("/");
});

app.get("/:id/edit", (req, res) => {
    const items = readItems();
    const item = items.find(i => i.id === req.params.id);
    res.render("edit", { item });
});

app.put("/:id", (req, res) => {
    const items = readItems();
    const index = items.findIndex(i => i.id === req.params.id);
    if (index !== -1) {
        items[index].name = req.body.item.name;
        items[index].description = req.body.item.description;
        writeItems(items);
    }
    res.redirect("/");
});

app.delete("/:id", (req, res) => {
    let items = readItems();
    items = items.filter(i => i.id !== req.params.id);
    writeItems(items);
    res.redirect("/");
});

// Start Server
app.listen(3000, () => {
    console.log("Server started on http://localhost:3000");
});
