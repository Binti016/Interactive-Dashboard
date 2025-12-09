import { useEffect, useState } from 'react'
import api from '../api'

export default function DispensingGrid({ filters }) {
  const [rows, setRows] = useState([])
  const [submitted, setSubmitted] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const tableType = filters?.tableType || 'Main Data'

  // ------------------------------------------------------------
  // Table Configs
  // ------------------------------------------------------------
  const tableConfigs = {
    'Main Data': {
      endpoint: '/dispensing',
      cols: [
        { key: 'slNo', label: 'Sl No', width: 'w-20', type: 'number' },
        { key: 'ProdName', label: 'Product Name', width: 'min-w-[18rem]' },
        { key: 'NoBatches', label: 'No of Batches', width: 'min-w-[8rem]' },
        { key: 'BatchSizekg', label: 'Batch Size (kg)', width: 'min-w-[10rem]' },
        { key: 'PType', label: 'P.Type', width: 'min-w-[8rem]' },
        { key: 'Process', label: 'Process', width: 'min-w-[10rem]' },
        { key: 'PackSize', label: 'Pack Size', width: 'min-w-[8rem]' },
        { key: 'BatchSizePcs', label: 'Batch Size (pcs)', width: 'min-w-[10rem]' },
        { key: 'TotalProdPcs', label: 'Total Production (pcs)', width: 'min-w-[10rem]' },
        { key: 'TotalProdKg', label: 'Total Production (kg)', width: 'min-w-[10rem]' },
        { key: 'NoBatchesCampaign', label: 'No of Campaigns', width: 'min-w-[12rem]' },
        { key: 'FullCleanRequired', label: 'Full Clean Required', width: 'min-w-[10rem]' },
        { key: 'PartialCleanRequired', label: 'Partial Clean Required', width: 'min-w-[12rem]' },
        { key: 'SettingRequired', label: 'Setting Required', width: 'min-w-[10rem]' },
        { key: 'BatchSpecificAuxWorkRequired', label: 'Batch Specific Auxiliary Work Required', width: 'min-w-[12rem]' },
        { key: 'FullCleanTotalTime', label: 'Full Clean Total Time (Hr)', width: 'min-w-[10rem]' },
        { key: 'PartialCleanTotalTime', label: 'Partial Clean Total Time (Hr)', width: 'min-w-[10rem]' },
        { key: 'SettingTotalTime', label: 'Setting Total Time (Hr)', width: 'min-w-[10rem]' },
        { key: 'BatchSpecificAuxWorkTotalTime', label: 'Batch Specific Auxiliary Work Total Time (Hr)', width: 'min-w-[12rem]' },
        { key: 'OtherTimes', label: 'Other Times', width: 'min-w-[8rem]' },
        { key: 'UnitDispensingTime', label: 'Unit Dispensing Time (Hr)', width: 'min-w-[12rem]' },
        { key: 'TotalDispensingTime', label: 'Total Dispensing Time (Hr)', width: 'min-w-[12rem]' },
        { key: 'TotalTime', label: 'Total Time (Hr)', width: 'min-w-[10rem]' },
        { key: 'UnitBatchTime', label: 'Unit Batch Time (Hr)', width: 'min-w-[10rem]' },
        { key: 'CapacityUtilization3Shifts', label: 'Capacity Utilization (3 Shifts)', width: 'min-w-[12rem]' },
        { key: 'CumulativeCapacity3Shifts', label: 'Cumulative Capacity (3 Shifts)', width: 'min-w-[12rem]' },
        { key: 'CapacityUtilization2Shifts', label: 'Capacity Utilization (2 Shifts)', width: 'min-w-[12rem]' },
        { key: 'CumulativeCapacity2Shifts', label: 'Cumulative Capacity (2 Shifts)', width: 'min-w-[12rem]' },
        { key: 'CapacityUtilization2Shifts22Days', label: 'Capacity Utilization (2 Shifts, 22 Days)', width: 'min-w-[14rem]' },
        { key: 'CumulativeCapacity2Shifts22Days', label: 'Cumulative Capacity (2 Shifts, 22 Days)', width: 'min-w-[14rem]' },
        { key: 'CapacityUtilizationSingleShift', label: 'Capacity Utilization (1 Shift)', width: 'min-w-[12rem]' },
        { key: 'CumulativeCapacitySingleShift', label: 'Cumulative Capacity (1 Shift)', width: 'min-w-[12rem]' },
        { key: 'BPCode', label: 'BP Code', width: 'min-w-[10rem]' },
        { key: 'Comment', label: 'Comment', width: 'min-w-[16rem]' },
      ],
      multipleRows: true,
    },
    'Support Data': {
      endpoint: '/dispensing-support',
      cols: [
        { key: 'NoOfMachines', label: 'No of Machines' },
        { key: 'FullCleanTime', label: 'Full Clean Time (Hr)' },
        { key: 'PartialCleanTime', label: 'Partial Clean Time (Hr)' },
        { key: 'BatchAuxTime', label: 'Batch Specific Auxiliary Time (Hr)' },
        { key: 'SettingTime', label: 'Setting Time (Hr)' },
        { key: 'Breakdown', label: 'Breakdown' },
        { key: 'DaysInMonth', label: 'Days in a Month' },
        { key: 'SingleShiftHour', label: 'Single Shift Working Hour' },
        { key: 'TwoShiftHour', label: '2 Shifts Working Hour' },
        { key: 'ThreeShiftHour', label: '3 Shifts Working Hour' },
        { key: 'NoOfCampaigns', label: 'No of Campaigns' },
        { key: 'OptionalDays', label: 'Optional Days' },
      ],
      multipleRows: false,
    },
    'Batch Specific Auxiliary Data': {
      endpoint: '/dispensing-auxiliary',
      cols: [
        { key: 'BalanceFunctionCheck', label: 'Balance Function Check (Hr)' },
        { key: 'MaterialIssue', label: 'Material Issue (Hr)' },
        { key: 'IBCContainerIssue', label: 'IBC & Product Container Issue (Hr)' },
        { key: 'MaterialTransfer', label: 'Material Transfer (Hr)' },
        { key: 'Documentation', label: 'Documentation (Hr)' },
        { key: 'InspectionTime', label: 'Inspection & Line Clearance Time (Hr)' },
      ],
      multipleRows: false,
    },
  }

  const config = tableConfigs[tableType]

  // ------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------
  function newRow(index) {
    const base = config.multipleRows ? { slNo: index + 1 } : {}
    config.cols.forEach(c => {
      if (!(c.key in base)) base[c.key] = ''
    })
    return base
  }

  // ------------------------------------------------------------
  // Load data on filter / tableType change
  // ------------------------------------------------------------
  useEffect(() => {
    async function loadData() {
      if (!filters.machine || !filters.monthyear) return
      setLoading(true)
      try {
        const res = await api.get(config.endpoint, { params: filters })
        if (res.data?.length > 0) {
          setRows(res.data[0].rows || [newRow(0)])
          setSubmitted(res.data)
          setMessage('Loaded saved data.')
        } else {
          setRows([newRow(0)])
          setSubmitted([])
          setMessage('No previous data found.')
        }
      } catch (e) {
        console.error('Load error:', e)
        setMessage('Failed to load data.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, tableType])

  // ------------------------------------------------------------
  // Row handlers
  // ------------------------------------------------------------
  function addRow() {
    if (!config.multipleRows) return
    setRows(prev => [...prev, newRow(prev.length)])
  }

  function deleteRow(i) {
    if (config.multipleRows) {
      setRows(prev =>
        prev
          .filter((_, idx) => idx !== i)
          .map((r, idx2) => ({ ...r, slNo: idx2 + 1 }))
      )
    } else {
      // For single-row tables: clear values
      setRows([newRow(0)])
    }
  }

  // ------------------------------------------------------------
  // Patch cell with auto-calculations for Main Data
  // ------------------------------------------------------------
  function patchCell(i, key, val) {
    setRows(prev => {
      // clone all rows so we don't mutate previous state
      const newRows = prev.map((r, idx) =>
        idx === i ? { ...r, [key]: val } : { ...r }
      )

      if (tableType === 'Main Data') {
        const row = newRows[i]

        // ---------- Auto 1: TotalDispensingTime = NoBatches × UnitDispensingTime ----------
        const nb = parseFloat(row.NoBatches || '0')
        const udt = parseFloat(row.UnitDispensingTime || '0')
        const totalDisp = (isNaN(nb) || isNaN(udt)) ? 0 : nb * udt
        newRows[i].TotalDispensingTime = String(totalDisp)

        // ---------- Auto 2: Cumulative fields (running sums) ----------
        let run3 = 0
        let run2 = 0
        let run22 = 0
        let run1 = 0

        newRows.forEach(r => {
          const u3 = parseFloat(r.CapacityUtilization3Shifts || '0')
          const u2 = parseFloat(r.CapacityUtilization2Shifts || '0')
          const u22 = parseFloat(r.CapacityUtilization2Shifts22Days || '0')
          const u1 = parseFloat(r.CapacityUtilizationSingleShift || '0')

          run3 += isNaN(u3) ? 0 : u3
          run2 += isNaN(u2) ? 0 : u2
          run22 += isNaN(u22) ? 0 : u22
          run1 += isNaN(u1) ? 0 : u1

          r.CumulativeCapacity3Shifts = String(run3)
          r.CumulativeCapacity2Shifts = String(run2)
          r.CumulativeCapacity2Shifts22Days = String(run22)
          r.CumulativeCapacitySingleShift = String(run1)
        })
      }

      return newRows
    })
  }

  // ------------------------------------------------------------
  // Save / Submit
  // ------------------------------------------------------------
  async function handleSave() {
    setLoading(true)
    setMessage('')
    try {
      const payload = { ...filters, rows }
      await api.post(config.endpoint, payload)
      setMessage('Saved successfully.')
    } catch (e) {
      console.error('Save error:', e)
      setMessage('Failed to save.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit() {
    setLoading(true)
    setMessage('')
    try {
      const res = await api.get(config.endpoint, { params: filters })
      setSubmitted(res.data || [])
      setMessage('Loaded submitted data.')
    } catch (e) {
      console.error('Submit load error:', e)
      setMessage('Failed to load submitted data.')
    } finally {
      setLoading(false)
    }
  }

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  return (
    <div className="space-y-2">
      <div className="text-lg  text-blue-700 mt-[-10px] font-medium">
        {filters.machine} • {filters.monthyear} • {tableType}
      </div>

      {/* Editable Table */}
      <div className="card relative border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto max-h-[60vh] table-scroll">
          <table className="min-w-max w-full border-collapse">
            <thead>
              <tr className="bg-gradient-to-b from-blue-50 to-blue-200 text-slate-800 text-sm font-semibold border-b border-blue-200">
                {config.cols.map(c => (
                  <th
                    key={c.key}
                    className={`px-3 py-2 text-left ${c.width || ''} border-r border-blue-200 last:border-r-0`}
                  >
                    {c.label}
                  </th>
                ))}
                {/* action column header (blank) */}
                <th className="w-24"></th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-blue-200 odd:bg-white even:bg-blue-50/50"
                >
                  {config.cols.map(c => (
                    <td
                      key={c.key}
                      className="px-2 py-1 border-r border-blue-200 last:border-r-0"
                    >
                      <input
                        type={c.type || 'text'}
                        className="table-input w-full bg-transparent"
                        value={row[c.key] ?? ''}
                        onChange={e => patchCell(i, c.key, e.target.value)}
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1 text-center">
                    <button
                      className="btn btn-danger px-3 py-1 text-xs"
                      onClick={() => deleteRow(i)}
                    >
                      {config.multipleRows ? 'Delete' : 'Clear'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer buttons */}
        <div className="bg-white border-t border-blue-100 px-3 py-2 flex items-center justify-between">
          {config.multipleRows ? (
            <button onClick={addRow} className="btn-add">
              + Add Row
            </button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="btn btn-primary disabled:opacity-60"
              disabled={loading}
            >
              Save
            </button>
            <button
              onClick={handleSubmit}
              className="btn disabled:opacity-60"
              disabled={loading}
            >
              Submit
            </button>
          </div>
        </div>
      </div>

      {message && <div className="text-sm text-green-600 mt-[-10px]">{message}</div>}

      {/* Submitted Data */}
      {submitted.length > 0 && (
        <div className="card p-2">
          <h3 className="text-base font-semibold mb-3">Submitted Data</h3>
          {submitted.map(entry => (
            <div
              key={entry.id}
              className="overflow-x-auto border border-slate-300 rounded-lg mb-4 table-scroll"
            >
              <table className="min-w-max w-full border-collapse">
                <thead>
                  <tr className="bg-slate-200 text-slate-800 text-sm font-semibold border-b border-slate-300">
                    {config.cols.map(c => (
                      <th
                        key={c.key}
                        className={`px-2 py-3 text-left ${c.width || ''} border-r border-slate-200 last:border-r-0`}
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entry.rows.map((r, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-200 odd:bg-white even:bg-slate-50"
                    >
                      {config.cols.map(c => (
                        <td
                          key={c.key}
                          className="px-2 py-2 border-r border-slate-200"
                        >
                          {r[c.key]}
                        </td>
                      ))}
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
