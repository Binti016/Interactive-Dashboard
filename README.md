# Machine Form App

A full-stack input form (Excel-like) with filters for **Date**, **Month**, **Facility**, and **Step**. 
After selecting all four filters, the Machine grid appears where you can type rows manually and **Save** (write to JSON) or **Submit** (fetch & preview saved data).

## Tech
- Frontend: React + Vite, TailwindCSS, Axios
- Backend: Node.js, Express
- Storage: Local JSON file (`server/db.json`)

## Quick start
### 1) Backend
```bash
cd server
npm install
npm start
# server runs at http://localhost:4000
```

### 2) Frontend
```bash
cd client
npm install
npm run dev
# app runs at http://localhost:5173
```

### Notes
- CORS is enabled for local dev.
- Data is stored in `server/db.json`. You can inspect it anytime.
- "Save" upserts by the unique key: (date, month, facility, step).
