
import React from "react";
import {
  Calendar,
  Plus,
  Search,
  Download,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  ChevronDown,
  MoreVertical,
} from "lucide-react";

export default function Maintenance() {
  const stats = [
    { title: "Total Maintenance", value: 156, color: "bg-blue-600", icon: Wrench },
    { title: "In Shop", value: 18, color: "bg-orange-500", icon: Wrench },
    { title: "Completed", value: 132, color: "bg-green-500", icon: CheckCircle2 },
    { title: "Due Soon", value: 12, color: "bg-violet-500", icon: Clock3 },
    { title: "Overdue", value: 6, color: "bg-red-500", icon: AlertTriangle },
  ];

  const rows = [
    {
      id: "WO-2024-0156",
      vehicle: "TS09AB1234",
      type: "Preventive",
      desc: "Engine Oil Change",
      date: "12 May 2024",
      cost: "₹8,500",
      status: "In Shop",
      next: "12 Jun 2024",
    },
    {
      id: "WO-2024-0155",
      vehicle: "AP28CD9012",
      type: "Repair",
      desc: "Brake System Repair",
      date: "11 May 2024",
      cost: "₹15,200",
      status: "Completed",
      next: "10 Aug 2024",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 ">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold">Maintenance</h1>
            <p className="text-slate-500">
              Track and manage vehicle maintenance records and schedules.
            </p>
          </div>

          <div className="flex gap-3">
            <button className="flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3">
              <Calendar size={18} />
              Maintenance Calendar
            </button>

            <button className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-white">
              <Plus size={18} />
              New Maintenance Log
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {stats.map(({ title, value, color, icon: Icon }) => (
            <div key={title} className="rounded-2xl bg-white p-5 shadow-sm border border-gray-300">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
                <Icon className="text-white" />
              </div>
              <p className="mt-4 text-slate-500">{title}</p>
              <h2 className="text-3xl font-bold">{value}</h2>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-300">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-3.5 text-slate-400" size={18}/>
              <input
                className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 outline-none"
                placeholder="Search by vehicle, reg. no., or work order..."
              />
            </div>

            {["Status","Maintenance Type","Priority","Date Range"].map(item=>(
              <button key={item} className="flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-3">
                {item}
                <ChevronDown size={16}/>
              </button>
            ))}

            <button className="flex items-center gap-2 rounded-xl border border-gray-300 px-5 py-3">
              <Download size={18}/>
              Export
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-slate-50">
                <tr>
                  {["Work Order","Vehicle","Type","Description","Service Date","Cost","Status","Next Due",""].map(h=>(
                    <th key={h} className="px-4 py-3 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(r=>(
                  <tr key={r.id} className="border-b hover:bg-slate-50 border-gray-300">
                    <td className="px-4 py-4">{r.id}</td>
                    <td className="px-4">{r.vehicle}</td>
                    <td className="px-4">{r.type}</td>
                    <td className="px-4">{r.desc}</td>
                    <td className="px-4">{r.date}</td>
                    <td className="px-4">{r.cost}</td>
                    <td className="px-4">
                      <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-600">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4">{r.next}</td>
                    <td className="px-4">
                      <MoreVertical size={18}/>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 rounded-xl bg-blue-50 p-4 text-sm text-slate-600">
            Adding a vehicle to a Maintenance Log automatically updates its status to
            <span className="mx-1 rounded bg-orange-100 px-2 py-1 text-orange-600">In Shop</span>
            and removes it from the driver's selection pool.
          </div>
        </div>
      </div>
    </div>
  );
}
