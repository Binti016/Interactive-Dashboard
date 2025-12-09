import { useEffect, useState } from "react"

export default function ProductionPrototypeFilterBar({
  locations = [],
  facilitiesByLocation = {},
  value,
  onChange,
}) {
  const [local, setLocal] = useState(value || {})
  const currentMonth = new Date().toISOString().slice(0, 7)

  useEffect(() => {
    setLocal(value || {})
  }, [value])

  function patch(patchObj) {
    const next = { ...local, ...patchObj }
    setLocal(next)
  }

  function handleLocationChange(e) {
    const location = e.target.value
    const next = { ...local, location, facility: "" } // reset facility
    setLocal(next)
  }

  function handleSubmit(e) {
    e.preventDefault()
    onChange?.(local)
  }

  const facilityOptions =
    facilitiesByLocation[local.location] || facilitiesByLocation["*"] || []

  return (
    <form onSubmit={handleSubmit} className="card p-3 sm:p-4 w-full">
      <div className="grid grid-cols-1 sm:grid-cols-4 lg:grid-cols-4 gap-4 items-end">
        {/* Location */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Location</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local.location || ""}
              onChange={handleLocationChange}
            >
              <option value="">Select location</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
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

        {/* Facility */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Facility</label>
          <div className="select-wrap">
            <select
              className="table-input select-input ring-1 ring-blue-300 pr-10 shadow-sm w-full"
              value={local.facility || ""}
              onChange={(e) => patch({ facility: e.target.value })}
              disabled={!local.location}
            >
              <option value="">
                {local.location ? "Select facility" : "Select location first"}
              </option>
              {facilityOptions.map((f) => (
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

        {/* Month-Year */}
        <div className="space-y-1 w-full mt-[-12px]">
          <label className="label font-medium">Month &amp; Year</label>
          <input
            type="month"
            className="table-input ring-1 ring-blue-300 shadow-sm w-full h-[1.96rem]"
            value={local.monthyear || currentMonth}
            onChange={(e) => patch({ monthyear: e.target.value })}
          />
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
