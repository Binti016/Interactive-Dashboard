import { useEffect, useState } from 'react'

export default function DispensingFilterBar({ machines, value, onChange }) {
  const [local, setLocal] = useState(value)
  const currentMonth = new Date().toISOString().slice(0, 7)

  useEffect(() => setLocal(value), [value])

  function patch(p) {
    const next = { ...local, ...p }
    setLocal(next)
  }

  function handleSubmit(e) {
    e.preventDefault()
    onChange?.(local)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-3 sm:p-4 w-full">
      <div className="grid grid-cols-1 sm:grid-cols-4 lg:grid-cols-4 gap-4 items-end">

        {/* Machine Dropdown */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Machine</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local?.machine || ''}
              onChange={e => patch({ machine: e.target.value })}
            >
              <option value="">Select machine</option>
              {machines.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            {/* Dropdown caret (same as FilterBar.jsx) */}
            <span className="select-caret">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path d="M7 11l5-5 5 5H7zM7 13h10l-5 5-5-5z" fill="currentColor" />
              </svg>
            </span>
          </div>
        </div>

        {/* Month-Year */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Month &amp; Year</label>
          <input
            type="month"
            className="table-input ring-1 ring-blue-300 shadow-sm w-full h-[1.96rem]"
            value={local?.monthyear || currentMonth}
            onChange={e => patch({ monthyear: e.target.value })}
          />
        </div>

        {/* Table Selection */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Table</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local?.tableType || 'Main Table'}
              onChange={e => patch({ tableType: e.target.value })}
            >
              <option>Main Data</option>
              <option>Support Data</option>
              <option>Batch Specific Auxiliary Data</option>
            </select>

            <span className="select-caret">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path d="M7 11l5-5 5 5H7zM7 13h10l-5 5-5-5z" fill="currentColor" />
              </svg>
            </span>
          </div>
        </div>

        {/* Submit */}
        <div className="space-y-1 w-full flex flex-col mt-[-12px]">
          <label className="label opacity-0 select-none">Submit</label>
          <button
            type="submit"
            className="btn btn-primary w-full py-2 text-sm font-semibold rounded-md"
          >
            Submit
          </button>
        </div>
      </div>
    </form>
  )
}
