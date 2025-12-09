import express from "express";
import fs from "fs/promises";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: false,
  })
);
app.use(express.json({ limit: "2mb" }));

const DB_PATH = path.join(__dirname, "db.json");

// -------------------- Utility --------------------
async function readDB() {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(raw);
}
async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

async function ensureDB() {
  try {
    await fs.access(DB_PATH);
  } catch {
    const initial = {
      steps: [
        "Dispensing",
        "Granulation",
        "Compression",
        "Coating",
        "Blister",
        "Bottle Filling",
        "Autocartooning",
        "Track and Trace",
      ],
      facilities: ["Mirpur PPF", "Mirpur GMF"],
      entries: [],
      machineInput2: [],
      dispensing: [],
      dispensingSupport: [],
      dispensingAuxiliary: [],
      productionPrototype: [], // 🔹 new store
    };
    await writeDB(initial);
  }
}
await ensureDB();

// -------------------- ROUTES --------------------
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.get("/api/steps", async (req, res) => res.json((await readDB()).steps));
app.get("/api/facilities", async (req, res) =>
  res.json((await readDB()).facilities)
);

// =============================================================
// MACHINE INPUT FORM - 1
// =============================================================
app.post("/api/entries", async (req, res) => {
  try {
    let { monthyear, month, facility, step, rows } = req.body || {};

    if (!monthyear && month) monthyear = month;

    if (!monthyear || !facility || !step || !Array.isArray(rows)) {
      return res.status(400).json({
        error: "Invalid payload. Required: monthyear, facility, step, rows[]",
      });
    }

    const db = await readDB();
    if (!db.entries) db.entries = [];

    const makeKey = (e) =>
      `${e.monthyear}::${e.facility}::${e.step}`.toLowerCase();
    const targetKey = makeKey({ monthyear, facility, step });

    const idx = db.entries.findIndex((e) => makeKey(e) === targetKey);

    if (idx >= 0) {
      db.entries[idx].rows = rows;
    } else {
      db.entries.push({
        id: nanoid(),
        monthyear,
        facility,
        step,
        rows,
      });
    }

    await writeDB(db);
    res.json({ ok: true, message: "Machine Input Form-1 saved successfully." });
  } catch (err) {
    console.error("POST /api/entries error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.get("/api/entries", async (req, res) => {
  try {
    const { monthyear, facility, step } = req.query;

    const db = await readDB();
    let list = db.entries || [];

    if (monthyear) list = list.filter((e) => e.monthyear === monthyear);
    if (facility) list = list.filter((e) => e.facility === facility);
    if (step) list = list.filter((e) => e.step === step);

    res.json(list);
  } catch (err) {
    console.error("GET /api/entries error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

// =============================================================
// MACHINE INPUT FORM - 2
// =============================================================
app.post("/api/machine-input-2", async (req, res) => {
  try {
    const { month, facility, step, rows } = req.body || {};

    if (!month || !facility || !step || !Array.isArray(rows)) {
      return res.status(400).json({
        error: "Invalid payload. Required: month, facility, step, rows[]",
      });
    }

    const db = await readDB();
    if (!db.machineInput2) db.machineInput2 = [];

    const makeKey = (e) =>
      `${e.month}::${e.facility}::${e.step}`.toLowerCase();
    const targetKey = makeKey({ month, facility, step });

    const idx = db.machineInput2.findIndex((e) => makeKey(e) === targetKey);

    if (idx >= 0) {
      db.machineInput2[idx].rows = rows;
    } else {
      db.machineInput2.push({
        id: nanoid(),
        month,
        facility,
        step,
        rows,
      });
    }

    await writeDB(db);
    res.json({ ok: true, message: "Machine Input Form-2 saved successfully." });
  } catch (err) {
    console.error("POST /api/machine-input-2 error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.get("/api/machine-input-2", async (req, res) => {
  try {
    const { month, facility, step } = req.query;

    const db = await readDB();
    let list = db.machineInput2 || [];

    if (month) list = list.filter((e) => e.month === month);
    if (facility) list = list.filter((e) => e.facility === facility);
    if (step) list = list.filter((e) => e.step === step);

    res.json(list);
  } catch (err) {
    console.error("GET /api/machine-input-2 error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

// =============================================================
// DISPENSING TABLES (3 Types)
// =============================================================

const makeDispensingKey = (e) =>
  `${e.machine}::${e.monthyear}`.toLowerCase();

// ----------------------- MAIN TABLE ---------------------------
app.post("/api/dispensing", async (req, res) => {
  try {
    const { machine, monthyear, rows } = req.body || {};
    if (!machine || !monthyear || !Array.isArray(rows))
      return res.status(400).json({ error: "Invalid payload." });

    const db = await readDB();
    if (!db.dispensing) db.dispensing = [];

    const targetKey = makeDispensingKey({ machine, monthyear });

    const idx = db.dispensing.findIndex(
      (e) => makeDispensingKey(e) === targetKey
    );

    if (idx >= 0) db.dispensing[idx].rows = rows;
    else db.dispensing.push({ id: nanoid(), machine, monthyear, rows });

    await writeDB(db);
    res.json({ ok: true, message: "Dispensing (Main Table) saved." });
  } catch (err) {
    console.error("POST /api/dispensing error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.get("/api/dispensing", async (req, res) => {
  try {
    const { machine, monthyear } = req.query;

    const db = await readDB();
    let list = db.dispensing || [];

    if (machine) list = list.filter((e) => e.machine === machine);
    if (monthyear) list = list.filter((e) => e.monthyear === monthyear);

    res.json(list);
  } catch (err) {
    console.error("GET /api/dispensing error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

// ----------------------- SUPPORT TABLE ---------------------------
app.post("/api/dispensing-support", async (req, res) => {
  try {
    const { machine, monthyear, rows } = req.body || {};
    if (!machine || !monthyear || !Array.isArray(rows))
      return res.status(400).json({ error: "Invalid payload." });

    const db = await readDB();
    if (!db.dispensingSupport) db.dispensingSupport = [];

    const targetKey = makeDispensingKey({ machine, monthyear });

    const idx = db.dispensingSupport.findIndex(
      (e) => makeDispensingKey(e) === targetKey
    );

    if (idx >= 0) db.dispensingSupport[idx].rows = rows;
    else db.dispensingSupport.push({ id: nanoid(), machine, monthyear, rows });

    await writeDB(db);
    res.json({ ok: true, message: "Support Table data saved." });
  } catch (err) {
    console.error("POST /api/dispensing-support error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.get("/api/dispensing-support", async (req, res) => {
  try {
    const { machine, monthyear } = req.query;

    const db = await readDB();
    let list = db.dispensingSupport || [];

    if (machine) list = list.filter((e) => e.machine === machine);
    if (monthyear) list = list.filter((e) => e.monthyear === monthyear);

    res.json(list);
  } catch (err) {
    console.error("GET /api/dispensing-support error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

// ----------------------- AUXILIARY TIME TABLE ---------------------------
app.post("/api/dispensing-auxiliary", async (req, res) => {
  try {
    const { machine, monthyear, rows } = req.body || {};
    if (!machine || !monthyear || !Array.isArray(rows))
      return res.status(400).json({ error: "Invalid payload." });

    const db = await readDB();
    if (!db.dispensingAuxiliary) db.dispensingAuxiliary = [];

    const targetKey = makeDispensingKey({ machine, monthyear });

    const idx = db.dispensingAuxiliary.findIndex(
      (e) => makeDispensingKey(e) === targetKey
    );

    if (idx >= 0) db.dispensingAuxiliary[idx].rows = rows;
    else
      db.dispensingAuxiliary.push({
        id: nanoid(),
        machine,
        monthyear,
        rows,
      });

    await writeDB(db);
    res.json({ ok: true, message: "Auxiliary Time Table data saved." });
  } catch (err) {
    console.error("POST /api/dispensing-auxiliary error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.get("/api/dispensing-auxiliary", async (req, res) => {
  try {
    const { machine, monthyear } = req.query;

    const db = await readDB();
    let list = db.dispensingAuxiliary || [];

    if (machine) list = list.filter((e) => e.machine === machine);
    if (monthyear) list = list.filter((e) => e.monthyear === monthyear);

    res.json(list);
  } catch (err) {
    console.error("GET /api/dispensing-auxiliary error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

// =============================================================
// PRODUCTION PROTOTYPE (shortage flags)
// =============================================================
const makePrototypeKey = (e) =>
  `${e.location}::${e.facility}::${e.monthyear}`.toLowerCase();

app.post("/api/production-prototype", async (req, res) => {
  try {
    const { location, facility, monthyear, rows } = req.body || {};
    if (!location || !facility || !monthyear || !Array.isArray(rows)) {
      return res.status(400).json({
        error:
          "Invalid payload. Required: location, facility, monthyear, rows[]",
      });
    }

    const db = await readDB();
    if (!db.productionPrototype) db.productionPrototype = [];

    const targetKey = makePrototypeKey({ location, facility, monthyear });

    const idx = db.productionPrototype.findIndex(
      (e) => makePrototypeKey(e) === targetKey
    );

    if (idx >= 0) {
      db.productionPrototype[idx].rows = rows;
    } else {
      db.productionPrototype.push({
        id: nanoid(),
        location,
        facility,
        monthyear,
        rows,
      });
    }

    await writeDB(db);
    res.json({ ok: true, message: "Production Prototype data saved." });
  } catch (err) {
    console.error("POST /api/production-prototype error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.get("/api/production-prototype", async (req, res) => {
  try {
    const { location, facility, monthyear } = req.query;

    const db = await readDB();
    let list = db.productionPrototype || [];

    if (location) list = list.filter((e) => e.location === location);
    if (facility) list = list.filter((e) => e.facility === facility);
    if (monthyear) list = list.filter((e) => e.monthyear === monthyear);

    res.json(list);
  } catch (err) {
    console.error("GET /api/production-prototype error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
});

// =============================================================
// START SERVER
// =============================================================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
