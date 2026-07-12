import React from "react";

const STATUS_STYLES = {
    Active: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    Available: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    "On Trip": "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
    "Off Duty": "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
    Suspended: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
};

const STATUS_DOT = {
    Active: "bg-emerald-500",
    Available: "bg-emerald-500",
    "On Trip": "bg-sky-500",
    "Off Duty": "bg-slate-400",
    Suspended: "bg-rose-500",
};

export default function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status] || STATUS_STYLES["Off Duty"]
                }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status] || STATUS_DOT["Off Duty"]
                    }`}
            />
            {status}
        </span>
    );
}