import React, { useMemo } from "react";
import {
  Plus,
  Download,
  Calendar,
  RotateCcw,
  ChevronDown,
  Fuel,
  Wallet,
  CircleDollarSign,
  Gauge,
  TrendingUp,
  Truck,
  CreditCard,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart,
} from "recharts";

/* =======================================================
                    DASHBOARD DATA
======================================================= */

const stats = [
  {
    title: "Fuel Cost",
    value: "₹18.75L",
    change: "+12.4%",
    icon: Fuel,
    color: "from-blue-500 to-cyan-500",
    bg: "bg-blue-50",
  },
  {
    title: "Other Expenses",
    value: "₹6.42L",
    change: "+4.6%",
    icon: Wallet,
    color: "from-violet-500 to-purple-500",
    bg: "bg-violet-50",
  },
  {
    title: "Operational Cost",
    value: "₹25.18L",
    change: "+8.1%",
    icon: CircleDollarSign,
    color: "from-green-500 to-emerald-500",
    bg: "bg-green-50",
  },
  {
    title: "Fuel Consumed",
    value: "45,812 L",
    change: "+2.8%",
    icon: Gauge,
    color: "from-orange-500 to-amber-500",
    bg: "bg-orange-50",
  },
  {
    title: "Avg Cost / Km",
    value: "₹24.68",
    change: "-1.2%",
    icon: TrendingUp,
    color: "from-pink-500 to-rose-500",
    bg: "bg-pink-50",
  },
];
const expenseRecords = [
  {
    id: 1,
    date: "31 May 2024",
    vehicle: "TS09AB1234",
    type: "Fuel",
    description: "Diesel - Bharat Petroleum",
    quantity: "120.5 L",
    amount: "₹12,650",
    payment: "Card",
    recordedBy: "Ravi Kumar",
  },
  {
    id: 2,
    date: "31 May 2024",
    vehicle: "AP28CD9012",
    type: "Toll",
    description: "ORR Toll Plaza",
    quantity: "1",
    amount: "₹350",
    payment: "Cash",
    recordedBy: "Suresh Reddy",
  },
  {
    id: 3,
    date: "30 May 2024",
    vehicle: "KA51EF7481",
    type: "Maintenance",
    description: "Engine Oil Change",
    quantity: "1",
    amount: "₹4,850",
    payment: "UPI",
    recordedBy: "Anil Sharma",
  },
  {
    id: 4,
    date: "30 May 2024",
    vehicle: "TS09AB1234",
    type: "Fuel",
    description: "HP Diesel Station",
    quantity: "118 L",
    amount: "₹11,980",
    payment: "Card",
    recordedBy: "Ravi Kumar",
  },
  {
    id: 5,
    date: "29 May 2024",
    vehicle: "MH12GH3456",
    type: "Toll",
    description: "Mumbai Pune Expressway",
    quantity: "1",
    amount: "₹275",
    payment: "Cash",
    recordedBy: "Ganesh Patil",
  },
];

const badgeColor = (type) => {
  switch (type) {
    case "Fuel":
      return "bg-blue-100 text-blue-700";
    case "Maintenance":
      return "bg-violet-100 text-violet-700";
    case "Toll":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

const paymentColor = (mode) => {
  switch (mode) {
    case "Card":
      return "bg-emerald-100 text-emerald-700";
    case "Cash":
      return "bg-yellow-100 text-yellow-700";
    case "UPI":
      return "bg-cyan-100 text-cyan-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};
const trendData = [
  { month: "Jan", fuel: 250000, expense: 85000 },
  { month: "Feb", fuel: 270000, expense: 90000 },
  { month: "Mar", fuel: 300000, expense: 102000 },
  { month: "Apr", fuel: 280000, expense: 96000 },
  { month: "May", fuel: 320000, expense: 118000 },
  { month: "Jun", fuel: 340000, expense: 121000 },
  { month: "Jul", fuel: 360000, expense: 134000 },
];

const pieData = [
  {
    name: "Fuel",
    value: 72,
    color: "#3b82f6",
  },
  {
    name: "Maintenance",
    value: 18,
    color: "#8b5cf6",
  },
  {
    name: "Toll",
    value: 10,
    color: "#f59e0b",
  },
];

const vehicles = [
  {
    id: 1,
    vehicle: "TS09AB1234",
    cost: 122850,
    percent: 90,
  },
  {
    id: 2,
    vehicle: "TS10CD3344",
    cost: 109200,
    percent: 82,
  },
  {
    id: 3,
    vehicle: "KA51EF7788",
    cost: 98640,
    percent: 71,
  },
  {
    id: 4,
    vehicle: "AP28GH1111",
    cost: 91400,
    percent: 65,
  },
];

/* =======================================================
                  REUSABLE COMPONENTS
======================================================= */

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div
      className="
      bg-white
      rounded-3xl
      border
      border-slate-200
      p-6
      shadow-sm
      hover:shadow-xl
      transition-all
      duration-300
      hover:-translate-y-1
    "
    >
      <div className="flex items-center justify-between">
        <div
          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color}
          flex items-center justify-center shadow-lg`}
        >
          <Icon className="text-white" size={26} />
        </div>

        <span className="text-green-600 font-semibold text-sm">
          {item.change}
        </span>
      </div>

      <p className="mt-5 text-slate-500">{item.title}</p>

      <h2 className="text-3xl font-bold mt-1">
        {item.value}
      </h2>

      <p className="text-xs text-slate-400 mt-2">
        Compared with last month
      </p>
    </div>
  );
}

function FilterButton({ children }) {
  return (
    <button
      className="
      px-5
      py-3
      rounded-xl
      border
      bg-white
      hover:bg-slate-50
      flex
      items-center
      gap-2
      text-sm
      font-medium
    "
    >
      {children}
      <ChevronDown size={16} />
    </button>
  );
}

/* =======================================================
                    MAIN COMPONENT
======================================================= */

export default function FuelExpenseManagement() {

  const totalExpense = useMemo(() => {
    return trendData.reduce(
      (sum, item) => sum + item.fuel + item.expense,
      0
    );
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">

      <div className="max-w-7xl mx-auto p-8">

        {/* HEADER */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">

          <div>

            <h1 className="text-4xl font-bold text-slate-800">
              Fuel & Expense Management
            </h1>

            <p className="text-slate-500 mt-2">
              Track fuel consumption and operational expenses across the fleet.
            </p>

          </div>

          <div className="flex gap-3 mt-5 lg:mt-0">

            <button
              className="
              px-6
              py-3
              rounded-xl
              border
              bg-white
              flex
              items-center
              gap-2
              hover:bg-slate-50
            "
            >
              <Download size={18} />
              Export Report
            </button>

            <button
              className="
              px-6
              py-3
              rounded-xl
              bg-gradient-to-r
              from-blue-600
              to-cyan-500
              text-white
              flex
              items-center
              gap-2
              shadow-lg
              hover:scale-105
              transition
            "
            >
              <Plus size={18} />
              Add Expense
            </button>

          </div>

        </div>

        {/* STATS */}

        <div className="grid xl:grid-cols-5 md:grid-cols-3 gap-6 mt-8">

          {stats.map((item) => (
            <StatCard
              key={item.title}
              item={item}
            />
          ))}

        </div>

        {/* FILTERS */}

        <div
          className="
          mt-8
          bg-white
          rounded-3xl
          border
          border-slate-200
          p-6
          shadow-sm
        "
        >

          <div className="flex flex-wrap gap-4">

            <button
              className="
              px-5
              py-3
              rounded-xl
              border
              flex
              items-center
              gap-2
              bg-slate-50
            "
            >
              <Calendar size={18} />
              01 May 2024 - 31 May 2024
            </button>

            <FilterButton>
              All Vehicles
            </FilterButton>

            <FilterButton>
              Expense Type
            </FilterButton>

            <FilterButton>
              Payment Mode
            </FilterButton>

            <button
              className="
              px-5
              py-3
              rounded-xl
              border
              flex
              items-center
              gap-2
              hover:bg-slate-50
            "
            >
              <RotateCcw size={18}/>
              Reset
            </button>

          </div>

          {/* PART 2 STARTS FROM HERE */}
          {/* ==========================
      CHARTS SECTION
========================== */}

<div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

  {/* Expense Trend */}

  <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">

    <div className="flex items-center justify-between mb-6">

      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Expense Trend
        </h2>

        <p className="text-sm text-slate-500">
          Fuel vs Other Expenses
        </p>
      </div>

      <span className="text-xs px-3 py-2 rounded-full bg-blue-50 text-blue-600 font-semibold">
        Last 7 Months
      </span>

    </div>

    <ResponsiveContainer
      width="100%"
      height={330}
    >
      <AreaChart data={trendData}>

        <defs>

          <linearGradient
            id="fuelGradient"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="5%"
              stopColor="#3b82f6"
              stopOpacity={0.35}
            />

            <stop
              offset="95%"
              stopColor="#3b82f6"
              stopOpacity={0}
            />

          </linearGradient>

          <linearGradient
            id="expenseGradient"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="5%"
              stopColor="#8b5cf6"
              stopOpacity={0.35}
            />

            <stop
              offset="95%"
              stopColor="#8b5cf6"
              stopOpacity={0}
            />

          </linearGradient>

        </defs>

        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
        />

        <XAxis dataKey="month" />

        <YAxis />

        <Tooltip />

        <Legend />

        <Area
          type="monotone"
          dataKey="fuel"
          stroke="#3b82f6"
          strokeWidth={3}
          fill="url(#fuelGradient)"
          name="Fuel"
        />

        <Area
          type="monotone"
          dataKey="expense"
          stroke="#8b5cf6"
          strokeWidth={3}
          fill="url(#expenseGradient)"
          name="Other Expenses"
        />

      </AreaChart>

    </ResponsiveContainer>

  </div>

  {/* Right Side */}

  <div className="space-y-6">

    {/* Expense Breakdown */}

    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">

      <h2 className="font-bold text-xl">
        Expense Breakdown
      </h2>

      <p className="text-sm text-slate-500 mb-5">
        Distribution by category
      </p>

      <ResponsiveContainer
        width="100%"
        height={250}
      >

        <PieChart>

          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={4}
          >

            {pieData.map((entry) => (

              <Cell
                key={entry.name}
                fill={entry.color}
              />

            ))}

          </Pie>

          <Tooltip />

          <Legend />

        </PieChart>

      </ResponsiveContainer>

    </div>

    {/* Operational Summary */}

    <div
      className="
      rounded-3xl
      bg-gradient-to-br
      from-blue-600
      via-cyan-600
      to-blue-700
      text-white
      p-6
      shadow-xl
    "
    >

      <p className="text-white/80 text-sm">
        Operational Cost
      </p>

      <h2 className="text-4xl font-bold mt-2">
        ₹{(totalExpense / 100000).toFixed(2)}L
      </h2>

      <div className="mt-5 flex items-center gap-2">

        <TrendingUp size={18}/>

        <span className="font-medium">
          +8.4% this month
        </span>

      </div>

    </div>

  </div>

</div>

{/* ==========================
      TOP VEHICLES
========================== */}

<div className="mt-8 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">

  <div className="flex items-center justify-between">

    <div>

      <h2 className="text-xl font-bold">
        Top Vehicles by Operational Cost
      </h2>

      <p className="text-sm text-slate-500">
        Highest spending fleet this month
      </p>

    </div>

  </div>

  <div className="mt-8 space-y-6">

    {vehicles.map((vehicle) => (

      <div
        key={vehicle.id}
      >

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-4">

            <div
              className="
              w-12
              h-12
              rounded-xl
              bg-blue-100
              flex
              items-center
              justify-center
            "
            >

              <Truck
                className="text-blue-600"
                size={22}
              />

            </div>

            <div>

              <h3 className="font-semibold">
                {vehicle.vehicle}
              </h3>

              <p className="text-sm text-slate-500">
                Operational Cost
              </p>

            </div>

          </div>

          <span className="font-bold text-lg">

            ₹{vehicle.cost.toLocaleString()}

          </span>

        </div>

        <div
          className="
          h-3
          bg-slate-100
          rounded-full
          overflow-hidden
          mt-4
        "
        >

          <div

            className="
            h-full
            rounded-full
            bg-gradient-to-r
            from-blue-500
            to-cyan-400
            transition-all
            duration-500
            "

            style={{
              width: `${vehicle.percent}%`,
            }}

          />

        </div>

      </div>

    ))}

  </div>

</div>

{/* ==========================
    PART 3 STARTS HERE
========================== */}
/* ======================================================
                    EXPENSE TABLE DATA
====================================================== */



/* ======================================================
                    TABLE
====================================================== */

<div className="mt-8 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

  <div className="px-6 py-5 border-b flex items-center justify-between">

    <div>

      <h2 className="text-xl font-bold">
        Expense Records
      </h2>

      <p className="text-slate-500 text-sm">
        Fuel logs and operational expenses
      </p>

    </div>

  </div>

  <div className="overflow-x-auto">

    <table className="w-full">

      <thead className="bg-slate-50">

        <tr className="text-left text-sm text-slate-600">

          {[
            "Date",
            "Vehicle",
            "Type",
            "Description",
            "Qty",
            "Amount",
            "Payment",
            "Recorded By",
          ].map((head) => (
            <th key={head} className="px-6 py-4 font-semibold">
              {head}
            </th>
          ))}

        </tr>

      </thead>

      <tbody>

        {expenseRecords.map((row) => (

          <tr
            key={row.id}
            className="border-t hover:bg-slate-50 transition"
          >

            <td className="px-6 py-5">
              {row.date}
            </td>

            <td className="px-6 py-5">

              <div className="flex items-center gap-3">

                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">

                  <Truck
                    className="text-blue-600"
                    size={18}
                  />

                </div>

                <span className="font-medium">
                  {row.vehicle}
                </span>

              </div>

            </td>

            <td className="px-6 py-5">

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColor(
                  row.type
                )}`}
              >
                {row.type}
              </span>

            </td>

            <td className="px-6 py-5">
              {row.description}
            </td>

            <td className="px-6 py-5">
              {row.quantity}
            </td>

            <td className="px-6 py-5 font-semibold text-slate-800">
              {row.amount}
            </td>

            <td className="px-6 py-5">

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${paymentColor(
                  row.payment
                )}`}
              >
                {row.payment}
              </span>

            </td>

            <td className="px-6 py-5">
              {row.recordedBy}
            </td>

          </tr>

        ))}

      </tbody>

    </table>

  </div>

  {/* Pagination */}

  <div className="flex flex-col md:flex-row items-center justify-between px-6 py-5 border-t bg-slate-50">

    <p className="text-sm text-slate-500">
      Showing 1–5 of 68 expenses
    </p>

    <div className="flex gap-2 mt-4 md:mt-0">

      {[1, 2, 3, 4].map((page) => (

        <button
          key={page}
          className={`w-10 h-10 rounded-xl border transition ${
            page === 1
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white hover:bg-slate-100"
          }`}
        >
          {page}
        </button>

      ))}

    </div>

  </div>

</div>

{/* Footer Card */}

<div className="mt-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 text-white">

  <div className="flex flex-col lg:flex-row justify-between items-center">

    <div>

      <h2 className="text-2xl font-bold">
        Fleet Operational Cost
      </h2>

      <p className="text-slate-300 mt-2">
        Total monthly operational expenditure across all active vehicles.
      </p>

    </div>

    <div className="mt-6 lg:mt-0 text-right">

      <h1 className="text-5xl font-black">
        ₹25.18L
      </h1>

      <p className="text-emerald-400 font-semibold mt-2">
        ▲ 8.4% compared to last month
      </p>

    </div>

  </div>

</div>

</div>
</div>
</div>
);
}