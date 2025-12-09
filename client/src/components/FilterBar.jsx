// src/components/FilterBar.jsx
import { useEffect, useState } from "react"

export default function FilterBar({ steps, facilities, value, onChange, onSubmit }) {
  const [local, setLocal] = useState(value)

  // ---------------------------------------------
  //  Static Location → Facility Mapping
  // ---------------------------------------------
  const locationFacilityMap = {
    Mirpur: ["Mirpur PPF", "Mirpur GMF"],
    Rajendrapur: ["Rajendrapur PPF"],
  }

  // Filter facilities based on selected location
  const filteredFacilities =
    local?.location && locationFacilityMap[local.location]
      ? locationFacilityMap[local.location]
      : []

  useEffect(() => setLocal(value), [value])

  function patch(p) {
    const next = { ...local, ...p }

    // When location changes → reset facility
    if (p.location) {
      next.facility = ""
    }

    setLocal(next)
  }

  function handleSubmit(e) {
    e.preventDefault()
    onChange?.(local)
    onSubmit?.(local)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-3 sm:p-4 w-full">
      <div className="grid grid-cols-1 sm:grid-cols-5 lg:grid-cols-5 gap-4 items-center">
        {/* Month & Year */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Month &amp; Year</label>
          <input
            type="month"
            name="monthyear"
            className="table-input ring-1 ring-blue-300 shadow-sm w-full h-[1.96rem]"
            value={local?.monthyear || ""}
            onChange={e => patch({ monthyear: e.target.value })}
          />
        </div>

        {/* Location */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Location</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local?.location || ""}
              onChange={e => patch({ location: e.target.value })}
            >
              <option value="">Select Location</option>
              <option value="Mirpur">Mirpur</option>
              <option value="Rajendrapur">Rajendrapur</option>
            </select>
            <span className="select-caret">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path
                  d="M7 11l5-5 5 5H7zM7 13h10l-5 5-5-5z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </div>
        </div>

        {/* Facility (Dynamic based on Location) */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Facility</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local?.facility || ""}
              onChange={e => patch({ facility: e.target.value })}
            >
              <option value="">Select Facility</option>
              {filteredFacilities.map(f => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <span className="select-caret">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path
                  d="M7 11l5-5 5 5H7zM7 13h10l-5 5-5-5z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </div>
        </div>

        {/* Step */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Step</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local?.step || ""}
              onChange={e => patch({ step: e.target.value })}
            >
              <option value="">Select Step</option>
              {steps.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span className="select-caret">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path
                  d="M7 11l5-5 5 5H7zM7 13h10l-5 5-5-5z"
                  fill="currentColor"
                />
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
