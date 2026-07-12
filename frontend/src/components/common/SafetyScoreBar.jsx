import React from "react";

export default function SafetyScoreBar({ score }) {
    let barColor = "bg-emerald-500";
    let textColor = "text-emerald-700";

    if (score < 70) {
        barColor = "bg-rose-500";
        textColor = "text-rose-700";
    } else if (score < 85) {
        barColor = "bg-amber-500";
        textColor = "text-amber-700";
    }

    return (
        <div className="flex items-center gap-2 min-w-[110px]">
            <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${score}%` }}
                />
            </div>
            <span className={`text-xs font-semibold tabular-nums ${textColor}`}>
                {score}
            </span>
        </div>
    );
}