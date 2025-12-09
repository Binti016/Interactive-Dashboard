// src/components/MachineGrid.jsx
import { useState, useEffect } from "react"
import api from "../api"

const cols = [
  { key: "slNo", label: "Sl No" },
  { key: "name", label: "Machine ERP Code" },
  { key: "manufacturer", label: "Machine Name" },
  { key: "capacityNo", label: "Capacity No" },
  { key: "capacityUnit", label: "Capacity Unit" },
  { key: "uom", label: "UOM" },
  { key: "isActive", label: "Is Active" },
]

// Editable table (has delete column)
const gridTemplateEdit =
  "grid grid-cols-[80px,2fr,2.5fr,1fr,1fr,1fr,1fr,96px]"

// Submitted table (NO delete column)
const gridTemplateSubmitted =
  "grid grid-cols-[80px,2fr,2.5fr,1fr,1fr,1fr,1fr]"

function newRow(index) {
  return {
    slNo: index + 1,
    name: "",
    manufacturer: "",
    capacityNo: "",
    capacityUnit: "",
    uom: "",
    isActive: "Active",
    capacityError: "",
  }
}

export default function MachineGrid({ filters }) {
  const [rows, setRows] = useState([newRow(0)])
  const [submitted, setSubmitted] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  // Load previous data
  useEffect(() => {
    async function loadPreviousData() {
      if (!filters.monthyear || !filters.facility || !filters.step) return
      setLoading(true)
      try {
        const res = await api.get("/entries", { params: filters })

        if (res.data?.length > 0) {
          const loadedRows = res.data[0].rows.map(r => ({
            ...r,
            capacityError: "",
          }))
          setRows(loadedRows)
          setSubmitted(res.data)
          setMessage("Loaded saved data for the selected filters.")
        } else {
          setRows([newRow(0)])
          setSubmitted([])
          setMessage("No previous data found for these filters.")
        }
      } catch {
        setMessage("Failed to load previous data.")
      } finally {
        setLoading(false)
      }
    }
    loadPreviousData()
  }, [filters])

  // Helpers
  const addRow = () => setRows(prev => [...prev, newRow(prev.length)])

  const deleteRow = i =>
    setRows(prev =>
      prev.filter((_, idx) => idx !== i).map((r, idx) => ({ ...r, slNo: idx + 1 }))
    )

  const formatWithCommas = val => {
    if (val === "" || isNaN(val)) return val
    const [intPart, decimalPart] = val.split(".")
    const formattedInt = parseInt(intPart, 10).toLocaleString()
    return decimalPart ? `${formattedInt}.${decimalPart}` : formattedInt
  }

  const cleanNumber = val => val.replace(/,/g, "")

  const patchCell = (i, key, val) => {
    setRows(prev =>
      prev.map((r, idx) => (idx === i ? { ...r, [key]: val } : r))
    )
  }

  // Numeric-only validation
  const handleCapacityInput = (i, value) => {
    let cleaned = value

    if (!/^[0-9]*\.?[0-9]*$/.test(cleaned)) {
      return setRows(prev =>
        prev.map((r, idx) =>
          idx === i
            ? { ...r, capacityError: "Only numeric values allowed" }
            : r
        )
      )
    }

    setRows(prev =>
      prev.map((r, idx) =>
        idx === i ? { ...r, capacityNo: cleaned, capacityError: "" } : r
      )
    )
  }

  const handleCapacityBlur = i => {
    setRows(prev =>
      prev.map((r, idx) => {
        if (idx !== i) return r
        const clean = cleanNumber(r.capacityNo)
        return {
          ...r,
          capacityNo: clean === "" ? "" : formatWithCommas(clean),
        }
      })
    )
  }

  // Save
  async function handleSave() {
    setLoading(true)
    setMessage("")

    const cleanedRows = rows.map(r => ({
      ...r,
      capacityNo: cleanNumber(r.capacityNo),
    }))

    try {
      const { monthyear, facility, step } = filters
      const payload = { monthyear, facility, step, rows: cleanedRows }

      await api.post("/entries", payload)
      setMessage("Saved successfully.")
    } catch (e) {
      setMessage(e?.response?.data?.error || "Failed to save.")
    } finally {
      setLoading(false)
    }
  }

  // Submit (reload submitted data)
  async function handleSubmit() {
    setLoading(true)
    setMessage("")
    try {
      const res = await api.get("/entries", { params: filters })
      setSubmitted(res.data || [])
      setMessage("Loaded saved data for the selected filters.")
    } catch {
      setMessage("Failed to load.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="text-lg text-blue-700 mt-[-10px]">
        <span className="font-medium ">Filters:</span>{" "}
        {filters.monthyear} • {filters.location} • {filters.facility} •{" "}
        {filters.step}
      </div>

      {/* Editable Table */}
      <div className="card overflow-x-auto border border-slate-100 rounded-md">
        {/* Header */}
        <div
          className={`${gridTemplateEdit} bg-gradient-to-b from-blue-50 to-blue-200 text-slate-800 text-sm font-semibold border-b border-blue-200`}
        >
          {cols.map(c => (
            <div
              key={c.key}
              className="px-3 py-2 border-r last:border-r-0 border-blue-200"
            >
              {c.label}
            </div>
          ))}
          <div></div>
        </div>

        {/* Editable Rows */}
        {rows.map((row, i) => (
          <div
            key={i}
            className={`
            ${gridTemplateEdit} 
            border-b border-blue-200 last:border-b-0
            ${i % 2 === 0 ? "bg-white" : "bg-blue-50/50"}
          `}
          >
            <div className="px-2 py-1 border-r border-blue-200">
              <input
                readOnly
                value={row.slNo}
                className="table-input bg-transparent"
              />
            </div>

            <div className="px-2 py-1 border-r border-blue-200">
              <input
                className="table-input bg-transparent"
                value={row.name}
                onChange={e => patchCell(i, "name", e.target.value)}
              />
            </div>

            <div className="px-2 py-1 border-r border-blue-200">
              <input
                className="table-input bg-transparent"
                value={row.manufacturer}
                onChange={e => patchCell(i, "manufacturer", e.target.value)}
              />
            </div>

            {/* Capacity No */}
            <div className="px-2 py-1 border-r border-blue-200">
              <input
                className={`table-input bg-transparent ${
                  row.capacityError ? "border-red-500" : ""
                }`}
                value={row.capacityNo}
                onChange={e => handleCapacityInput(i, e.target.value)}
                onBlur={() => handleCapacityBlur(i)}
              />
              {row.capacityError && (
                <p className="text-xs text-red-600 mt-1">
                  {row.capacityError}
                </p>
              )}
            </div>

            <div className="px-2 py-1 border-r border-blue-200">
              <input
                className="table-input bg-transparent"
                value={row.capacityUnit}
                onChange={e => patchCell(i, "capacityUnit", e.target.value)}
              />
            </div>

            <div className="px-2 py-1 border-r border-blue-200">
              <input
                className="table-input bg-transparent"
                value={row.uom}
                onChange={e => patchCell(i, "uom", e.target.value)}
              />
            </div>

            {/* Active Green Text */}
            <div className="px-2 py-1 border-r border-blue-200">
              <select
                className={`table-input font-semibold bg-transparent ${
                  row.isActive === "Active"
                    ? "text-green-600"
                    : "text-slate-700"
                }`}
                value={row.isActive}
                onChange={e => patchCell(i, "isActive", e.target.value)}
              >
                <option className="text-green-600">Active</option>
                <option className="text-slate-700">Deactive</option>
              </select>
            </div>

            <div className="px-2 py-1 flex items-center">
              <button
                className="btn btn-danger px-3 py-1 text-xs"
                onClick={() => deleteRow(i)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {/* Footer */}
        <div className="px-3 py-2 flex items-center justify-between border-t border-blue-100">
          <button onClick={addRow} className="btn-add">
            + Add Row
          </button>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="btn btn-primary"
              disabled={loading}
            >
              Save
            </button>
            <button onClick={handleSubmit} className="btn" disabled={loading}>
              Submit
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className="text-sm text-green-700 mt-[-10px]">{message}</div>
      )}

      {/* Submitted Data */}
      {submitted.length > 0 && (
        <div className="card p-2">
          <h3 className="text-base font-semibold mb-3">Submitted Data</h3>

          {submitted.map(entry => (
            <div
              key={entry.id}
              className="mb-6 border border-slate-300 rounded-md overflow-hidden"
            >
              {/* Header (NO DELETE COLUMN) */}
              <div
                className={`${gridTemplateSubmitted} bg-gradient-to-b from-slate-100 to-slate-200 text-slate-800 text-sm font-semibold border-b border-slate-300`}
              >
                {cols.map(c => (
                  <div
                    key={c.key}
                    className="px-3 py-2 border-r last:border-r-0 border-slate-300"
                  >
                    {c.label}
                  </div>
                ))}
              </div>

              {/* Submitted Rows */}
              {entry.rows.map((r, idx) => (
                <div
                  key={idx}
                  className={`${gridTemplateSubmitted} border-b border-slate-200 last:border-b-0 ${
                    idx % 2 === 0 ? "bg-white" : "bg-slate-50"
                  }`}
                >
                  <div className="px-3 py-2 border-r border-slate-200">
                    {r.slNo}
                  </div>
                  <div className="px-3 py-2 border-r border-slate-200">
                    {r.name}
                  </div>
                  <div className="px-3 py-2 border-r border-slate-200">
                    {r.manufacturer}
                  </div>
                  <div className="px-3 py-2 border-r border-slate-200">
                    {r.capacityNo}
                  </div>
                  <div className="px-3 py-2 border-r border-slate-200">
                    {r.capacityUnit}
                  </div>
                  <div className="px-3 py-2 border-r border-slate-200">
                    {r.uom}
                  </div>

                  {/* Active Green */}
                  <div
                    className={`px-3 py-2 border-r border-slate-200 font-semibold ${
                      r.isActive === "Active"
                        ? "text-green-600"
                        : "text-slate-700"
                    }`}
                  >
                    {r.isActive}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
