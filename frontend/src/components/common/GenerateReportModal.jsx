import { useState } from "react";
import {
  X,
  FileText,
  CalendarDays,
  Check,
  Loader2,
  Download,
} from "lucide-react";

const metrics = [
  { id: "summary", label: "Executive Summary" },
  { id: "trips", label: "Trip Analytics" },
  { id: "fleet", label: "Fleet Performance" },
  { id: "fuel", label: "Fuel Analytics" },
  { id: "expenses", label: "Expense Analysis" },
  { id: "maintenance", label: "Maintenance Analysis" },
  { id: "insights", label: "AI Operational Insights" },
];

const reportTypes = [
  "Complete Operations Report",
  "Fleet Performance Report",
  "Financial & Expense Report",
  "Trip Operations Report",
];

function GenerateReportModal({ open, onClose, onGenerate }) {
  const [reportType, setReportType] = useState("Complete Operations Report");

  const [dateRange, setDateRange] = useState("30");
  const [selectedMetrics, setSelectedMetrics] = useState(
    metrics.map((metric) => metric.id),
  );

  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const toggleMetric = (id) => {
    setSelectedMetrics((current) =>
      current.includes(id)
        ? current.filter((metric) => metric !== id)
        : [...current, id],
    );
  };

  const handleGenerate = async () => {
    setLoading(true);

    try {
      await onGenerate({
        reportType,
        days: Number(dateRange),
        metrics: selectedMetrics,
      });

      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/30 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-[20px] border border-border/50 bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold text-text-primary">
                Generate Analytics Report
              </h2>

              <p className="text-[11px] text-text-secondary">
                Configure your report before exporting
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary transition hover:bg-background"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div>
            <label className="text-[11px] font-semibold text-text-primary">
              Report Type
            </label>

            <select
              value={reportType}
              onChange={(event) => setReportType(event.target.value)}
              className="mt-2 h-10 w-full rounded-xl border border-border/70 bg-surface px-3 text-xs text-text-primary outline-none transition focus:border-primary"
            >
              {reportTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-text-primary">
              Reporting Period
            </label>

            <div className="mt-2 grid grid-cols-4 gap-2">
              {[
                ["7", "7 Days"],
                ["30", "30 Days"],
                ["90", "90 Days"],
                ["365", "1 Year"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setDateRange(value)}
                  className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-[11px] font-medium transition ${
                    dateRange === value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border/70 text-text-secondary hover:bg-background"
                  }`}
                >
                  <CalendarDays size={14} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-text-primary">
                Include Metrics
              </label>

              <button
                onClick={() =>
                  setSelectedMetrics(
                    selectedMetrics.length === metrics.length
                      ? []
                      : metrics.map((metric) => metric.id),
                  )
                }
                className="text-[10px] font-semibold text-primary"
              >
                {selectedMetrics.length === metrics.length
                  ? "Clear All"
                  : "Select All"}
              </button>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {metrics.map((metric) => {
                const selected = selectedMetrics.includes(metric.id);

                return (
                  <button
                    key={metric.id}
                    onClick={() => toggleMetric(metric.id)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                      selected
                        ? "border-primary/40 bg-primary/5"
                        : "border-border/60 hover:bg-background"
                    }`}
                  >
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                        selected
                          ? "border-primary bg-primary text-white"
                          : "border-border"
                      }`}
                    >
                      {selected && <Check size={12} />}
                    </div>

                    <span
                      className={`text-[11px] font-medium ${
                        selected ? "text-text-primary" : "text-text-secondary"
                      }`}
                    >
                      {metric.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-primary/5 px-4 py-3">
            <p className="text-[10px] leading-4 text-text-secondary">
              The generated PDF will include selected analytics, charts,
              performance metrics and operational insights for the chosen
              reporting period.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border/50 px-6 py-4">
          <button
            onClick={onClose}
            className="h-10 rounded-xl border border-border px-4 text-[11px] font-semibold text-text-secondary transition hover:bg-background"
          >
            Cancel
          </button>

          <button
            disabled={loading || selectedMetrics.length === 0}
            onClick={handleGenerate}
            className="flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-dark px-5 text-[11px] font-semibold text-white shadow-md shadow-primary/20 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download size={15} />
                Generate PDF
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default GenerateReportModal;
