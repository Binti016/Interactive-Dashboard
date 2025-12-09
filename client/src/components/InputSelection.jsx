import { Link } from "react-router-dom"

export default function InputSelection() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="card max-w-lg w-full p-8 rounded-2xl shadow-md border border-slate-200 text-center bg-white">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          Select Input Form
        </h2>
        <p className="text-slate-500 mb-8">
          Choose which input form you’d like to open
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Machine Input */}
          <Link
            to="/machine-input-1"
            className="flex items-center justify-center px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm transition-all duration-150 hover:shadow-md"
          >
            Machine Input
          </Link>

          {/* Dispensing Input */}
          <Link
            to="/dispensing-input"
            className="flex items-center justify-center px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm transition-all duration-150 hover:shadow-md"
          >
            Dispensing Input
          </Link>

          {/* Production Prototype Input */}
          <Link
            to="/production-prototype"
            className="flex items-center justify-center px-6 py-4 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-xl shadow-sm transition-all duration-150 hover:shadow-md sm:col-span-2"
          >
            Production Prototype
          </Link>
        </div>

        {/* Optional future form */}
        {/* <div className="mt-6">
          <Link
            to="/machine-input-2"
            className="text-sm text-blue-600 hover:underline"
          >
            Go to Machine Input Form - 2
          </Link>
        </div> */}
      </div>
    </div>
  )
}
