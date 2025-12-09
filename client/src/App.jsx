// src/App.jsx
import { useEffect, useState } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import api from "./api"

// Components
import FilterBar from "./components/FilterBar.jsx"
import MachineGrid from "./components/MachineGrid.jsx"
import Breadcrumb from "./components/Breadcrumb.jsx"
import InputSelection from "./components/InputSelection.jsx"
import DispensingGrid from "./components/DispensingGrid.jsx"
import DispensingFilterBar from "./components/DispensingFilterBar.jsx"

// Production Prototype components
import ProductionPrototypeFilterBar from "./components/ProductionPrototypeFilterBar.jsx"
import ProductionPrototypeGrid from "./components/ProductionPrototypeGrid.jsx"

// 🔹 Static master product list (dropdown + generic map)
const MASTER_PRODUCTS = [
  {
    id: "p1",
    name: "DINOVO TABLET 500 MG",
    generic: "NAPROXEN+ESOMEPRAZOLE",
  },
  {
    id: "p2",
    name: "HYRONATE INJECTION 20 MG 2 ML",
    generic: "HYALURONATE",
  },
  {
    id: "p3",
    name: "ESOTID MUPS TABLET 20 MG",
    generic: "ESOMEPRAZOLE",
  },
  {
    id: "p4",
    name: "KALCORAL-DX TABLET 600 MG",
    generic: "CORAL CALCIUM CARBONATE+VIT-D",
  },
  {
    id: "p5",
    name: "ITRAZEN SB CAPSULE 65 MG",
    generic: "ITRACONAZOLE",
  },
  {
    id: "p6",
    name: "CLORON TABLET 0.5 MG",
    generic: "CLONAZEPAM",
  },
  {
    id: "p7",
    name: "MEGAPAN TABLET",
    generic: "HERBAL",
  },
  {
    id: "p8",
    name: "OCARNIX TABLET 330 MG",
    generic: "LEVOCARNITINE",
  },
]

// ------------------------------------------------------------
// Machine Input Form - 1 Page
// ------------------------------------------------------------
function MachineInputPage() {
  const [steps, setSteps] = useState([])
  const [facilities, setFacilities] = useState([])

  function getPrevMonthIso() {
    const d = new Date()
    d.setMonth(d.getMonth() - 1)
    return d.toISOString().slice(0, 7) // "YYYY-MM"
  }

  const [filters, setFilters] = useState({
    monthyear: getPrevMonthIso(),
    facility: "",
    step: "",
    location: "",
  })

  const [showGrid, setShowGrid] = useState(false)

  useEffect(() => {
    async function boot() {
      const s = await api.get("/steps")
      setSteps(s.data || [])
      const f = await api.get("/facilities")
      setFacilities(f.data || [])
    }
    boot()
  }, [])

  useEffect(() => {
    const ready = filters.monthyear && filters.facility && filters.step
    setShowGrid(!!ready)
  }, [filters])

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full space-y-4">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Breadcrumb />
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-[-10px]">
              Machine Input
            </h1>
          </div>
        </header>

        <FilterBar
          steps={steps}
          facilities={facilities}
          value={filters}
          onChange={setFilters}
        />

        {showGrid ? (
          <MachineGrid filters={filters} />
        ) : (
          <div className="card p-6 text-slate-600">
            Select <b>Month/Year</b>, <b>Facility</b> and <b>Step</b> to begin.
          </div>
        )}
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Dispensing Input Form Page
// ------------------------------------------------------------
function DispensingInputPage() {
  const [machines] = useState(["EQ 002", "EQ 222"])

  function getPrevMonthIso() {
    const d = new Date()
    d.setMonth(d.getMonth() - 1)
    return d.toISOString().slice(0, 7)
  }

  const [filters, setFilters] = useState({
    machine: "",
    monthyear: getPrevMonthIso(),
  })

  const [showGrid, setShowGrid] = useState(false)

  useEffect(() => {
    setShowGrid(filters.machine && filters.monthyear)
  }, [filters])

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full space-y-4">
        <header>
          <Breadcrumb />
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-[-10px]">
            Dispensing Input
          </h1>
        </header>

        <DispensingFilterBar
          machines={machines}
          value={filters}
          onChange={setFilters}
        />

        {showGrid ? (
          <DispensingGrid filters={filters} />
        ) : (
          <div className="card p-6 text-slate-600">
            Select <b>Machine</b> and <b>Month/Year</b> to begin.
          </div>
        )}
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Production Prototype Page (dynamic)
// ------------------------------------------------------------
function ProductionPrototypePage() {
  const locations = ["Mirpur", "Rajendrapur"]
  const facilitiesByLocation = {
    Mirpur: ["Mirpur PPF", "Mirpur GMF"],
    Rajendrapur: ["Rajendrapur PPF"],
  }

  function getPrevMonthIso() {
    const d = new Date()
    d.setMonth(d.getMonth() - 1)
    return d.toISOString().slice(0, 7)
  }

  const [filters, setFilters] = useState({
    location: "",
    facility: "",
    monthyear: getPrevMonthIso(),
  })

  const masterProducts = MASTER_PRODUCTS

  const showGrid = filters.location && filters.facility && filters.monthyear

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full space-y-4">
        <header>
          <Breadcrumb />
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-[-10px]">
            Production Prototype
          </h1>
        </header>

        <ProductionPrototypeFilterBar
          locations={locations}
          facilitiesByLocation={facilitiesByLocation}
          value={filters}
          onChange={setFilters}
        />

        {showGrid ? (
          <ProductionPrototypeGrid filters={filters} products={masterProducts} />
        ) : (
          <div className="card p-6 text-slate-600">
            Select <b>Location</b>, <b>Facility</b> and <b>Month/Year</b> to
            view and flag products.
          </div>
        )}
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Placeholder Page
// ------------------------------------------------------------
function PlaceholderPage({ title }) {
  return (
    <div className="min-h-screen p-6">
      <Breadcrumb />
      <div className="card p-6 text-center text-slate-600">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-2">This page will be implemented soon.</p>
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Main App Component with Routing
// ------------------------------------------------------------
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/input-selection" replace />} />
        <Route path="/input-selection" element={<InputSelection />} />

        {/* Machine Input Form - 1 only */}
        <Route path="/machine-input-1" element={<MachineInputPage />} />

        {/* Dispensing Input */}
        <Route path="/dispensing-input" element={<DispensingInputPage />} />

        {/* Production Prototype */}
        <Route
          path="/production-prototype"
          element={<ProductionPrototypePage />}
        />

        {/* Fallback / Placeholder */}
        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
    </BrowserRouter>
  )
}
