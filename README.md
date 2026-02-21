# NorthStar Advisory Services – Client Portal
## COMP2024 – Lab 5: Dynamic View Generation Using EJS Template Engine

---

## Project Overview

This project is a server-rendered web application built for NorthStar Advisory Services as part of Lab 5. The goal was to build an internal client portal that dynamically generates pages using the EJS template engine, reusable layout components, and a JSON dataset.

The application demonstrates full CRUD (Create, Read, Update, Delete) functionality for client records. All pages share a consistent layout using a shared header, navigation bar, and footer rendered through Express EJS Layouts middleware. No page requires manual updates when the dataset changes — everything renders dynamically from the JSON file.

---

## Technologies Used

- **Node.js** – Runtime environment
- **Express.js** – Web framework
- **EJS** – Template engine for server-side rendering
- **express-ejs-layouts** – Shared layout middleware
- **Bootstrap 5** – CSS framework for styling
- **JSON** – Used as the operational data source

---

## How to Install and Run

### Step 1 – Clone or download the repository
```bash
git clone <your-repo-link-here>
```

### Step 2 – Navigate to the backend folder
```bash
cd "NorthStar Client Portal/backend"
```

### Step 3 – Install dependencies
```bash
npm install
```

### Step 4 – Start the application
```bash
npm start
```

### Step 5 – Open in browser

Go to: **http://localhost:3000**

---

## Project Structure
```
NorthStar Client Portal/
├── README.md
└── backend/
    ├── app.js
    ├── package.json
    ├── controllers/
    │   └── clientController.js
    ├── routes/
    │   └── clientRoutes.js
    ├── data/
    │   └── clients.json
    ├── views/
    │   ├── layouts/
    │   │   └── main.ejs
    │   ├── partials/
    │   │   ├── header.ejs
    │   │   ├── navigation.ejs
    │   │   └── footer.ejs
    │   └── pages/
    │       ├── home.ejs
    │       ├── clients.ejs
    │       ├── clientDetails.ejs
    │       ├── clientCreate.ejs
    │       ├── clientEdit.ejs
    │       ├── clientDelete.ejs
    │       └── notFound.ejs
    └── public/
        ├── css/
        │   └── styles.css
        └── images/
```

---

## Implemented Routes

### SSR Pages

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Home page |
| GET | `/clients` | View all clients |
| GET | `/clients/create` | Form to add a new client |
| POST | `/clients/create` | Submits the new client form |
| GET | `/clients/:id` | View one client profile |
| GET | `/clients/:id/edit` | Form to edit a client |
| POST | `/clients/:id/edit` | Submits the edit form |
| GET | `/clients/:id/delete` | Delete confirmation page |
| POST | `/clients/:id/delete` | Confirms and deletes client |

### API Endpoints (JSON)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/clients` | Get all clients |
| POST | `/api/clients` | Create a new client |
| GET | `/api/clients/:id` | Get one client by ID |
| PUT | `/api/clients/:id` | Update a client by ID |
| DELETE | `/api/clients/:id` | Delete a client by ID |

---

## Bug Identified and Fixed

During development, the client details page was crashing whenever a user navigated to any individual client profile at `/clients/:id`.

### Root Cause

The bug was caused by a **variable name mismatch** between the controller and the EJS template. At some point during development, the variable name in `clientController.js` was changed from `clientt` (double t) to `client` (single t) inside the `renderClientDetails` function:
```js
// Broken version in controller
const client = findClientById(clients, req.params.id);
res.render("pages/clientDetails", {
  client,  // sending as "client"
});
```

However, the `clientDetails.ejs` template was still referencing the old variable name `clientt` (double t):
```html
<!-- EJS was still expecting "clientt" -->
<%= clientt.fullName %>
<%= clientt.email %>
```

Because EJS received `client` but tried to render `clientt`, it threw a reference error and crashed the page for every client profile request. A debug line `console.log("client keys:", Object.keys(client || {}))` was added to the controller during troubleshooting, which confirmed the variable was being passed correctly from the data layer — the problem was purely the naming inconsistency between the controller and the view.

### Fix Applied

The variable name was standardized to `clientt` (double t) consistently across both the controller and all EJS templates, resolving the crash.


## Notes

- All pages use the shared `main.ejs` layout which includes the header, navigation, and footer partials
- Client data is stored in `data/clients.json` and persists between server restarts
- Form validation is handled server-side in the controller and errors are displayed back on the form
- Risk category badges are colour coded — green for Low, yellow for Medium, red for High