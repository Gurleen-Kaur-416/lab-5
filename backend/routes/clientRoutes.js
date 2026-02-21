import express from "express";
import {
  renderHome,
  renderClientsList,
  renderClientDetails,
  renderCreateClientForm,
  handleCreateClient,
  renderEditClientForm,
  handleUpdateClient,
  renderDeleteClientConfirm,
  handleDeleteClient,
  apiGetClients,
  apiGetClientById,
  apiCreateClient,
  apiUpdateClient,
  apiDeleteClient,
} from "../controllers/clientController.js";

const router = express.Router();

// ── SSR Routes ────────────────────────────────────────────────────────────────
router.get("/", renderHome);
router.get("/clients", renderClientsList);
router.get("/clients/create", renderCreateClientForm);        // CREATE – show form
router.post("/clients/create", handleCreateClient);           // CREATE – handle submit
router.get("/clients/:id", renderClientDetails);              // READ   – one client
router.get("/clients/:id/edit", renderEditClientForm);        // UPDATE – show form
router.post("/clients/:id/edit", handleUpdateClient);         // UPDATE – handle submit
router.get("/clients/:id/delete", renderDeleteClientConfirm); // DELETE – confirm page
router.post("/clients/:id/delete", handleDeleteClient);       // DELETE – handle submit

// ── API Routes ────────────────────────────────────────────────────────────────
router.get("/api/clients", apiGetClients);
router.post("/api/clients", apiCreateClient);
router.get("/api/clients/:id", apiGetClientById);
router.put("/api/clients/:id", apiUpdateClient);
router.delete("/api/clients/:id", apiDeleteClient);

export default router;