import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.join(__dirname, "..", "data", "clients.json");

// ── Helpers ─────────────────────────────────────────────────────────────────

const loadClients = () => {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const saveClients = (clients) => {
  fs.writeFileSync(DATA_PATH, JSON.stringify(clients, null, 2), "utf-8");
};

const findClientById = (clients, id) =>
  clients.find((c) => String(c.id) === String(id));

const nextId = (clients) =>
  clients.length > 0 ? Math.max(...clients.map((c) => c.id)) + 1 : 101;

// ── SSR: Home ────────────────────────────────────────────────────────────────

export const renderHome = (req, res) => {
  const clients = loadClients();
  res.render("pages/home", {
    pageTitle: "Home",
    totalClients: clients.length,
    message:
      "This portal demonstrates dynamic server-side rendering using EJS layouts and partials.",
    now: new Date().toLocaleString(),
  });
};

// ── SSR: Client List – READ ALL ──────────────────────────────────────────────

export const renderClientsList = (req, res) => {
  const clients = loadClients();
  res.render("pages/clients", {
    pageTitle: "Clients",
    clients,
    totalClients: clients.length,
    now: new Date().toLocaleString(),
  });
};

// ── SSR: Client Details – READ ONE ──────────────────────────────────────────

export const renderClientDetails = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/notFound", {
      pageTitle: "Client Not Found",
      now: new Date().toLocaleString(),
    });
  }
  res.render("pages/clientDetails", {
    pageTitle: `${clientt.fullName} – Profile`,
    clientt,
    now: new Date().toLocaleString(),
  });
};

// ── SSR: Show Create Form – CREATE GET ──────────────────────────────────────

export const renderCreateClientForm = (req, res) => {
  res.render("pages/clientCreate", {
    pageTitle: "Add New Client",
    errors: [],
    formData: {},
    now: new Date().toLocaleString(),
  });
};

// ── SSR: Handle Create Submit – CREATE POST ──────────────────────────────────

export const handleCreateClient = (req, res) => {
  const { fullName, email, riskCategory, createdDate } = req.body;
  const errors = [];

  if (!fullName || fullName.trim() === "") errors.push("Full Name is required.");
  if (!email || email.trim() === "") errors.push("Email is required.");
  if (!riskCategory || !["Low", "Medium", "High"].includes(riskCategory))
    errors.push("Risk Category must be Low, Medium, or High.");
  if (!createdDate || createdDate.trim() === "") errors.push("Created Date is required.");

  if (errors.length > 0) {
    return res.status(400).render("pages/clientCreate", {
      pageTitle: "Add New Client",
      errors,
      formData: req.body,
      now: new Date().toLocaleString(),
    });
  }

  const clients = loadClients();
  const newClient = {
    id: nextId(clients),
    fullName: fullName.trim(),
    email: email.trim(),
    riskCategory,
    createdDate: createdDate.trim(),
  };
  clients.push(newClient);
  saveClients(clients);

  res.redirect("/clients");
};

// ── SSR: Show Edit Form – UPDATE GET ────────────────────────────────────────

export const renderEditClientForm = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/notFound", {
      pageTitle: "Client Not Found",
      now: new Date().toLocaleString(),
    });
  }
  res.render("pages/clientEdit", {
    pageTitle: "Edit Client",
    clientt,
    errors: [],
    now: new Date().toLocaleString(),
  });
};

// ── SSR: Handle Edit Submit – UPDATE POST ────────────────────────────────────

export const handleUpdateClient = (req, res) => {
  const { fullName, email, riskCategory, createdDate } = req.body;
  const errors = [];

  if (!fullName || fullName.trim() === "") errors.push("Full Name is required.");
  if (!email || email.trim() === "") errors.push("Email is required.");
  if (!riskCategory || !["Low", "Medium", "High"].includes(riskCategory))
    errors.push("Risk Category must be Low, Medium, or High.");
  if (!createdDate || createdDate.trim() === "") errors.push("Created Date is required.");

  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));

  if (index === -1) {
    return res.status(404).render("pages/notFound", {
      pageTitle: "Client Not Found",
      now: new Date().toLocaleString(),
    });
  }

  if (errors.length > 0) {
    return res.status(400).render("pages/clientEdit", {
      pageTitle: "Edit Client",
      clientt: { ...clients[index], ...req.body },
      errors,
      now: new Date().toLocaleString(),
    });
  }

  clients[index] = {
    ...clients[index],
    fullName: fullName.trim(),
    email: email.trim(),
    riskCategory,
    createdDate: createdDate.trim(),
  };
  saveClients(clients);

  res.redirect(`/clients/${req.params.id}`);
};

// ── SSR: Show Delete Confirmation – DELETE GET ───────────────────────────────

export const renderDeleteClientConfirm = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/notFound", {
      pageTitle: "Client Not Found",
      now: new Date().toLocaleString(),
    });
  }
  res.render("pages/clientDelete", {
    pageTitle: "Delete Client",
    clientt,
    now: new Date().toLocaleString(),
  });
};

// ── SSR: Handle Delete Submit – DELETE POST ──────────────────────────────────

export const handleDeleteClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).render("pages/notFound", {
      pageTitle: "Client Not Found",
      now: new Date().toLocaleString(),
    });
  }
  clients.splice(index, 1);
  saveClients(clients);
  res.redirect("/clients");
};

// ── API: GET all clients ─────────────────────────────────────────────────────

export const apiGetClients = (req, res) => {
  const clients = loadClients();
  res.json({ total: clients.length, clients });
};

// ── API: GET client by id ────────────────────────────────────────────────────

export const apiGetClientById = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });
  }
  res.json({ clientt });
};

// ── API: POST create client ──────────────────────────────────────────────────

export const apiCreateClient = (req, res) => {
  const { fullName, email, riskCategory, createdDate } = req.body;
  if (!fullName || !email || !riskCategory || !createdDate) {
    return res.status(400).json({
      error: "fullName, email, riskCategory, and createdDate are all required.",
    });
  }
  const clients = loadClients();
  const newClient = {
    id: nextId(clients),
    fullName: fullName.trim(),
    email: email.trim(),
    riskCategory,
    createdDate: createdDate.trim(),
  };
  clients.push(newClient);
  saveClients(clients);
  res.status(201).json({ message: "Client created successfully.", client: newClient });
};

// ── API: PUT update client ───────────────────────────────────────────────────

export const apiUpdateClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });
  }
  const { fullName, email, riskCategory, createdDate } = req.body;
  clients[index] = {
    ...clients[index],
    ...(fullName && { fullName: fullName.trim() }),
    ...(email && { email: email.trim() }),
    ...(riskCategory && { riskCategory }),
    ...(createdDate && { createdDate: createdDate.trim() }),
  };
  saveClients(clients);
  res.json({ message: "Client updated successfully.", client: clients[index] });
};

// ── API: DELETE client ───────────────────────────────────────────────────────

export const apiDeleteClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });
  }
  const deleted = clients.splice(index, 1)[0];
  saveClients(clients);
  res.json({ message: "Client deleted successfully.", client: deleted });
};