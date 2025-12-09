import { useEffect, useState } from "react"
import api from "../api"

export default function ProductionPrototypeGrid({ filters, products }) {
  const [rows, setRows] = useState([])
  const [submitted, setSubmitted] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  // ------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------
  function newRow(index) {
    return {
      slNo: index + 1,
      productId: "",
      productName: "",
      generic: "",
      couldStart: true, // true = could start, false = could not start
      plannedStartDate: "",
      actualStartDate: "",
      comment: "",
    }
  }

  function patchRow(index, patch) {
    setRows(prev =>
      prev.map((r, i) => (i === index ? { ...r, ...patch } : r))
    )
  }

  // product type / select (with auto generic)
  function handleProductInput(index, value) {
    const prod = products.find(p => p.name === value)
    if (prod) {
      patchRow(index, {
        productId: prod.id,
        productName: prod.name,
        generic: prod.generic,
      })
    } else {
      patchRow(index, {
        productId: "",
        productName: value,
      })
    }
  }

  function toggleCouldStart(index) {
    setRows(prev =>
      prev.map((r, i) => {
        if (i !== index) return r
        const next = { ...r, couldStart: !r.couldStart }

        // If just turned to "Could Start" and no actual date yet, set today
        if (!r.couldStart && !r.actualStartDate) {
          next.actualStartDate = new Date().toISOString().slice(0, 10)
        }
        return next
      })
    )
  }

  function addRow() {
    setRows(prev => [...prev, newRow(prev.length)])
  }

  function deleteRow(i) {
    setRows(prev =>
      prev
        .filter((_, idx) => idx !== i)
        .map((r, idx2) => ({ ...r, slNo: idx2 + 1 }))
    )
  }

  // ------------------------------------------------------------
  // Load data
  // ------------------------------------------------------------
  useEffect(() => {
    async function loadData() {
      const { location, facility, monthyear } = filters || {}
      if (!location || !facility || !monthyear) return

      setLoading(true)
      setMessage("")
      try {
        const res = await api.get("/production-prototype", { params: filters })
        if (res.data?.length > 0) {
          setRows(
            Array.isArray(res.data[0].rows) && res.data[0].rows.length
              ? res.data[0].rows
              : [newRow(0)]
          )
          setSubmitted(res.data)
          setMessage("Loaded saved data.")
        } else {
          setRows([newRow(0)])
          setSubmitted([])
          setMessage("No previous data found.")
        }
      } catch (e) {
        console.error("Load error:", e)
        setMessage("Failed to load data.")
      } finally {
        setLoading(false)
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  // ------------------------------------------------------------
  // Save / reload submitted
  // ------------------------------------------------------------
  async function handleSave() {
    setLoading(true)
    setMessage("")
    try {
      const payload = { ...filters, rows }
      await api.post("/production-prototype", payload)
      setMessage("Saved successfully.")
    } catch (e) {
      console.error("Save error:", e)
      setMessage("Failed to save.")
    } finally {
      setLoading(false)
    }
  }

  async function handleReloadSubmitted() {
    setLoading(true)
    setMessage("")
    try {
      const res = await api.get("/production-prototype", { params: filters })
      setSubmitted(res.data || [])
      setMessage("Loaded submitted data.")
    } catch (e) {
      console.error("Submit load error:", e)
      setMessage("Failed to load submitted data.")
    } finally {
      setLoading(false)
    }
  }

  const headerText = `${filters.location || ""} • ${filters.facility || ""} • ${
    filters.monthyear || ""
  }`

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  return (
    <div className="space-y-2">
      <div className="text-lg text-blue-700 mt-[-10px] font-medium">
        {headerText}
      </div>

      {/* Editable Table */}
      <div className="card relative border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto max-h-[60vh] table-scroll">
          <table className="min-w-max w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gradient-to-b from-blue-50 to-blue-200 text-slate-800 text-sm font-semibold border-b border-blue-200 text-center">
                <th className="px-3 py-2  w-20 border-r border-blue-200">
                  Sl No
                </th>
                <th className="px-3 py-2  min-w-[18rem] border-r border-blue-200">
                  Product (select or type)
                </th>
                <th className="px-3 py-2  min-w-[14rem] border-r border-blue-200">
                  Generic
                </th>
                <th className="px-3 py-2  min-w-[9rem] border-r border-blue-200">
                  Status
                </th>
                <th className="px-3 py-2  min-w-[11rem] border-r border-blue-200">
                  Planned Start Date
                </th>
                <th className="px-3 py-2  min-w-[11rem] border-r border-blue-200">
                  Actual Start Date
                </th>
                <th className="px-3 py-2  min-w-[18rem] border-r border-blue-200">
                  Reason
                </th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const shortageWord = row.generic || "Naproxen"
                const commentPlaceholder = row.couldStart
                  ? "Optional note"
                  : `e.g. ${shortageWord} shortage, process could not start`

                return (
                  <tr
                    key={i}
                    className="border-b border-blue-200 odd:bg-white even:bg-blue-50/50"
                  >
                    {/* Sl No */}
                    <td className="px-2 py-1 border-r border-blue-200 text-center">
                      {row.slNo}
                    </td>

                    {/* Product: single input + datalist */}
                    <td className="px-2 py-1 border-r border-blue-200 align-top">
                      <input
                        list={`products-${i}`}
                        type="text"
                        className="table-input w-full text-xs"
                        placeholder="Type or select product"
                        value={row.productName || ""}
                        onChange={e => handleProductInput(i, e.target.value)}
                      />
                      <datalist id={`products-${i}`}>
                        {products.map(p => (
                          <option key={p.id} value={p.name} />
                        ))}
                      </datalist>
                    </td>

                    {/* Generic: auto-fill + manual edit */}
                    <td className="px-2 py-1 border-r border-blue-200 align-top">
                      <input
                        type="text"
                        className="table-input w-full text-xs"
                        placeholder="Generic (auto or type)"
                        value={row.generic || ""}
                        onChange={e =>
                          patchRow(i, { generic: e.target.value })
                        }
                      />
                    </td>

                    {/* Could Start? flag */}
                    <td className="px-2 py-1 border-r border-blue-200 text-center align-middle">
                      <button
                        type="button"
                        onClick={() => toggleCouldStart(i)}
                        className={
                          "inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm transition " +
                          (row.couldStart
                            ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                            : "bg-red-100 text-red-700 ring-1 ring-red-300")
                        }
                      >
                        {row.couldStart ? (
                          <>
                            <span className="mr-1">✓</span> Could Start
                          </>
                        ) : (
                          <>
                            <span className="mr-1">✕</span> Could Not Start
                          </>
                        )}
                      </button>
                    </td>

                    {/* Planned Start Date */}
                    <td className="px-2 py-1 border-r border-blue-200 align-top">
                      <div className="relative">
                        <input
                          type="date"
                          className={`
                            table-input w-full text-xs pl-8 pr-2 py-1 rounded-md border
                            border-slate-300 bg-white
                            focus:ring-2 focus:ring-blue-300 transition
                          `}
                          value={row.plannedStartDate || ""}
                          onChange={e =>
                            patchRow(i, { plannedStartDate: e.target.value })
                          }
                        />
                        <span className="absolute left-2 top-1.5 text-slate-500 pointer-events-none">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="18"
                              rx="2"
                              ry="2"
                            />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        </span>
                      </div>
                    </td>

                    {/* Actual Start Date */}
                    <td className="px-2 py-1 border-r border-blue-200 align-top">
                      {row.couldStart ? (
                        <div className="relative">
                          <input
                            type="date"
                            className={`
                              table-input w-full text-xs pl-8 pr-2 py-1 rounded-md border
                              border-slate-300 bg-white
                              focus:ring-2 focus:ring-blue-300 transition
                            `}
                            value={row.actualStartDate || ""}
                            onChange={e =>
                              patchRow(i, { actualStartDate: e.target.value })
                            }
                          />
                          <span className="absolute left-2 top-1.5 text-slate-500 pointer-events-none">
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <rect
                                x="3"
                                y="4"
                                width="18"
                                height="18"
                                rx="2"
                                ry="2"
                              />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center rounded-md bg-amber-50 border border-amber-400 px-3 py-1 text-xs text-amber-700">
                          Not applicable
                        </div>
                      )}
                    </td>

                    {/* Comment */}
                    <td className="px-2 py-1 border-r border-blue-200 align-top">
                      <input
                        type="text"
                        className="table-input w-full text-xs"
                        placeholder={commentPlaceholder}
                        value={row.comment || ""}
                        onChange={e =>
                          patchRow(i, { comment: e.target.value })
                        }
                      />
                    </td>

                    {/* delete */}
                    <td className="px-2 py-1 text-center align-top">
                      <button
                        className="btn btn-danger px-3 py-1 text-xs"
                        onClick={() => deleteRow(i)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* footer buttons */}
        <div className="bg-white border-t border-blue-100 px-3 py-2 flex items-center justify-between">
          <button onClick={addRow} className="btn-add">
            + Add Row
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="btn btn-primary disabled:opacity-60"
              disabled={loading}
            >
              Save
            </button>
            <button
              onClick={handleReloadSubmitted}
              className="btn disabled:opacity-60"
              disabled={loading}
            >
              Submit
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className="text-sm text-green-700 mt-[-6px]">{message}</div>
      )}

      {/* Submitted Data Table */}
      {submitted.length > 0 && (
        <div className="card p-2">
          <h3 className="text-base font-semibold mb-3">Submitted Data</h3>
          {submitted.map(entry => (
            <div
              key={entry.id}
              className="overflow-x-auto border border-slate-300 rounded-lg mb-4 table-scroll"
            >
              <table className="min-w-max w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-200 text-slate-800 text-sm font-semibold border-b border-slate-300 text-center">
                    <th className="px-2 py-3  w-20 border-r border-slate-200">
                      Sl No
                    </th>
                    <th className="px-2 py-3  min-w-[18rem] border-r border-slate-200">
                      Product
                    </th>
                    <th className="px-2 py-3  min-w-[14rem] border-r border-slate-200">
                      Generic
                    </th>
                    <th className="px-2 py-3 min-w-[10rem] border-r border-slate-200">
                      Status
                    </th>
                    <th className="px-2 py-3 min-w-[11rem] border-r border-slate-200">
                      Planned Start Date
                    </th>
                    <th className="px-2 py-3  min-w-[11rem] border-r border-slate-200">
                      Actual Start Date
                    </th>
                    <th className="px-2 py-3  min-w-[18rem] border-r border-slate-200">
                      Reason
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {entry.rows.map((r, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-200 odd:bg-white even:bg-slate-50"
                    >
                      <td className="px-2 py-2 border-r border-slate-200 text-center">
                        {r.slNo}
                      </td>
                      <td className="px-2 py-2 border-r border-slate-200">
                        {r.productName}
                      </td>
                      <td className="px-2 py-2 border-r border-slate-200">
                        {r.generic}
                      </td>
                      <td className="px-2 py-2 border-r border-slate-200 text-center">
                        <span
                          className={
                            "inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm " +
                            (r.couldStart
                              ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                              : "bg-red-100 text-red-700 ring-1 ring-red-300")
                          }
                        >
                          {r.couldStart ? (
                            <>
                              <span className="mr-1">✓</span> Could Start
                            </>
                          ) : (
                            <>
                              <span className="mr-1">✕</span> Could Not Start
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-2 py-2 border-r border-slate-200">
                        {r.plannedStartDate || ""}
                      </td>
                      <td className="px-2 py-2 border-r border-slate-200">
                        {r.couldStart ? r.actualStartDate || "" : "Not applicable"}
                      </td>
                      <td className="px-2 py-2 border-r border-slate-200">
                        {r.comment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
