const express = require("express");
const bodyParser = require("body-parser");
const methodOverride = require("method-override");
const fs = require("fs");
const path = require("path");

const app = express();

// Path to JSON database file
const dbPath = path.join(__dirname, "data", "items.json");

// Auto-create data folder and JSON file if missing
if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });
    fs.writeFileSync(dbPath, "[]", "utf8");
}

// Middleware
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static("public")); // for CSS or JS if needed

// Helper functions
function readItems() {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
}

function writeItems(items) {
    fs.writeFileSync(dbPath, JSON.stringify(items, null, 2));
}

// Routes

// Home — list all items
app.get("/", (req, res) => {
    const items = readItems();
    res.render("index", { items });
});

// New item form
app.get("/new", (req, res) => {
    res.render("new");
});

// Create item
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

// Edit item form
app.get("/:id/edit", (req, res) => {
    const items = readItems();
    const item = items.find(i => i.id === req.params.id);
    if (!item) return res.status(404).send("Item not found");
    res.render("edit", { item });
});

// Update item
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

// Delete item
app.delete("/:id", (req, res) => {
    let items = readItems();
    items = items.filter(i => i.id !== req.params.id);
    writeItems(items);
    res.redirect("/");
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
