import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import ejs from "ejs";
import expressLayouts from "express-ejs-layouts";

import clientRoutes from "./routes/clientRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // required for HTML form POST submissions

app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  next();
});

// Views
const viewsRoot = path.join(__dirname, "views");
app.set("view engine", "ejs");
app.set("views", viewsRoot);

app.engine("ejs", (filePath, options, callback) => {
  const renderOptions = { ...options, filename: filePath, root: [viewsRoot] };
  ejs.renderFile(filePath, renderOptions, callback);
});

app.use(expressLayouts);
app.set("layout", "layouts/main");

// Static assets
app.use(express.static(path.join(__dirname, "public")));
app.use("/app", express.static(path.join(__dirname, "..", "frontend")));

// Routes
app.use("/", clientRoutes);

// 404 handler
app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Not Found", path: req.path });
  }
  return res.status(404).render("pages/notFound", {
    pageTitle: "Page Not Found",
    now: new Date().toLocaleString(),
  });
});

app.listen(PORT, () => {
  console.log(`NorthStar Portal running: http://localhost:${PORT}`);
  console.log(`SSR Routes:  /  |  /clients  |  /clients/:id`);
  console.log(`CRUD Routes: /clients/create  |  /clients/:id/edit  |  /clients/:id/delete`);
  console.log(`API Routes:  /api/clients  |  /api/clients/:id`);
});