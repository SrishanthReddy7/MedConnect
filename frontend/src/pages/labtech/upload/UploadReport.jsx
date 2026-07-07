import { useState, useEffect } from "react";
import { uploadLabReport } from "../../../api/labTech.api";
import { useSearchParams } from "react-router-dom";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-sm font-semibold text-slate-400 mb-1.5";

function UploadReport() {
    const [searchParams] = useSearchParams();
    const prefilledOrderId = searchParams.get("orderId") || "";

    const [form, setForm] = useState({ labOrderId: prefilledOrderId, resultSummary: "", criticalFlag: false });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);

    useEffect(() => {
        if (prefilledOrderId) setForm(prev => ({ ...prev, labOrderId: prefilledOrderId }));
    }, [prefilledOrderId]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };
    const handleFileChange = (e) => setFile(e.target.files[0] || null);

    const handleSubmit = async (e) => {
        e.preventDefault(); setAlert(null);
        if (!form.labOrderId.trim()) return setAlert({ type: "error", message: "Lab Order ID is required." });
        if (!file) return setAlert({ type: "error", message: "Please select a PDF report file." });
        if (file.type !== "application/pdf") return setAlert({ type: "error", message: "Only PDF files are allowed." });

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("labOrderId", form.labOrderId.trim());
            formData.append("resultSummary", form.resultSummary.trim());
            formData.append("criticalFlag", form.criticalFlag ? "true" : "false");
            formData.append("report", file);
            await uploadLabReport(formData);
            setAlert({ type: "success", message: "Report uploaded successfully! Lab order marked as COMPLETED." });
            setForm({ labOrderId: "", resultSummary: "", criticalFlag: false });
            setFile(null);
            document.getElementById("report-file-input").value = "";
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Upload failed. Please try again." });
        } finally { setLoading(false); }
    };

    return (
        <div className="max-w-xl">
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Upload Lab Report</h1>
                <p className="text-slate-400 mt-1">Attach a PDF report to a lab order. PDF only.</p>
            </div>

            {alert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-5 text-sm font-medium"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="rounded-2xl p-6 space-y-5" style={cardStyle}>
                {/* Lab Order ID */}
                <div>
                    <label className={labelCls}>Lab Order ID <span className="text-red-500">*</span></label>
                    <input type="text" name="labOrderId" value={form.labOrderId} onChange={handleChange}
                        placeholder="Paste Lab Order ID" required className={inputCls} style={inputStyle} />
                    <p className="text-xs text-slate-600 mt-1">Find the order ID in the Lab Orders page.</p>
                </div>

                {/* PDF Drop Zone */}
                <div>
                    <label className={labelCls}>Report File (PDF only) <span className="text-red-500">*</span></label>
                    <div className="rounded-xl p-6 text-center cursor-pointer transition-all"
                        style={{ border: `2px dashed ${file ? "rgba(14,165,233,0.5)" : "rgba(255,255,255,0.1)"}`, background: "rgba(8,16,40,0.4)" }}>
                        <input id="report-file-input" type="file" accept="application/pdf"
                            onChange={handleFileChange} className="hidden" />
                        <label htmlFor="report-file-input" className="cursor-pointer block">
                            <div className="text-4xl mb-2">📄</div>
                            {file ? (
                                <p className="text-sm font-semibold text-sky-400">{file.name}</p>
                            ) : (
                                <>
                                    <p className="text-sm font-semibold text-slate-300">Click to select PDF</p>
                                    <p className="text-xs text-slate-500 mt-0.5">or drag and drop here</p>
                                </>
                            )}
                        </label>
                    </div>
                </div>

                {/* Result Summary */}
                <div>
                    <label className={labelCls}>Result Summary</label>
                    <textarea name="resultSummary" value={form.resultSummary} onChange={handleChange}
                        rows={3} placeholder="e.g. Haemoglobin: 12.5 g/dL, WBC: Normal range..."
                        className={`${inputCls} resize-none`} style={inputStyle} />
                </div>

                {/* Critical Flag */}
                <div className="flex items-center gap-3 rounded-xl p-4"
                    style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}>
                    <input type="checkbox" id="criticalFlag" name="criticalFlag"
                        checked={form.criticalFlag} onChange={handleChange}
                        className="w-4 h-4 accent-red-500 cursor-pointer" />
                    <label htmlFor="criticalFlag" className="text-sm font-semibold text-red-400 cursor-pointer">
                        🚨 Mark as Critical Result
                    </label>
                    <p className="text-xs text-red-500 ml-auto">Sends immediate alert to patient</p>
                </div>

                <button type="submit" disabled={loading}
                    className="w-full font-bold py-3 rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed text-white"
                    style={{ background: "linear-gradient(135deg,#0369A1,#0EA5E9)" }}>
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Uploading...
                        </span>
                    ) : "📤 Upload Report"}
                </button>
            </form>
        </div>
    );
}

export default UploadReport;
