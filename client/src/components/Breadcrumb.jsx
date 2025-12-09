import { Home, Folder, FileInput, Cog } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

export default function Breadcrumb() {
  const { pathname } = useLocation()

  const crumbs = [
    { name: "Home", icon: Home, href: "/" },
    { name: "Capacity", icon: Folder, href: "#" },
    { name: "Input", icon: FileInput, href: "/input-selection" },
  ]

  // Add last crumb dynamically
  if (pathname.includes("machine-input-1")) {
    crumbs.push({ name: "Machine", icon: Cog })
  } else if (pathname.includes("machine-input-2")) {
    crumbs.push({ name: "Machine Input Form-2", icon: Cog })
  } else if (pathname.includes("dispensing-input")) {
    crumbs.push({ name: "Dispensing", icon: Cog })
  } else if (pathname.includes("production-prototype")) {
    crumbs.push({ name: "Production Prototype", icon: Cog })
  }

  return (
    <nav className="text-sm mb-4" aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-slate-600">
        {crumbs.map((crumb, i) => {
          const Icon = crumb.icon
          const isLast = i === crumbs.length - 1
          return (
            <li key={crumb.name} className="flex items-center gap-1">
              {crumb.href && !isLast ? (
                <Link
                  to={crumb.href}
                  className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                >
                  <Icon size={15} className="text-blue-500" />
                  <span className="font-medium">{crumb.name}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1 text-slate-800 font-semibold">
                  <Icon size={15} className="text-blue-600" />
                  <span>{crumb.name}</span>
                </div>
              )}
              {!isLast && (
                <svg
                  className="mx-2 text-slate-400"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
