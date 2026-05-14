import { AlertTriangle, FileCode2 } from "lucide-react";

interface ErrorInsightProps {
    onPreviewChanges: (logId: string) => void;
}

const ErrorInsight = ({ onPreviewChanges }: ErrorInsightProps) => {
    const errorInsightData = [{
        "log_id": "log-fc333943",
        "timestamp": "2026-05-14T11:11:05.442622",
        "error_type": "KafkaException: UNKNOWN_TOPIC_OR_PART",
        "analysis": "Kafka topic 'mobile-usage' does not exist or is not available on the broker. The consumer is attempting to subscribe to a topic that hasn't been created or is inaccessible.",
        "fixable": true,
        "confidence": 0.95,
        "status": "analyzed",
        "file_path": "/app/consumer/billing_consumer.py",
        "line_number": 201,
        "function_name": "start",
        "repository": "https://github.com/kkankonkar/mobile-usage-platform"
    },
    {
        "log_id": "log-fc333943",
        "timestamp": "2026-05-14T11:11:05.442622",
        "error_type": "KafkaException: Producer Database",
        "analysis": "Kafka topic 'database' unavailable. The producer is attempting to subscribe to a topic that hasn't been created or is inaccessible.",
        "fixable": false,
        "confidence": 0.95,
        "status": "analyzed",
        "file_path": "/app/consumer/billing_producer.py",
        "line_number": 201,
        "function_name": "start",
        "repository": "https://github.com/kkankonkar/mobile-usage-platform"
    }]
    const handlePreviewChanges = (logId: string) => {
        console.log("Preview code changes for:", logId);
        onPreviewChanges(logId);
    };
    return (<div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-2xl font-semibold">
                    Error Insights
                </h2>

                <p className="text-slate-400 text-sm mt-1">
                    AI-generated root cause analysis from uploaded logs
                </p>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm px-4 py-2 rounded-xl">
                {errorInsightData.length} Issues Detected
            </div>
        </div>

        <div className="space-y-6">
            {errorInsightData.map((error, index) => (
                <div
                    key={`${error.log_id}-${index}`}
                    className="space-y-5"
                >
                    {/* Main Error */}
                    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <AlertTriangle className="w-5 h-5 text-red-400" />

                                    <h3 className="font-semibold text-lg">
                                        {error.error_type}
                                    </h3>
                                </div>

                                <p className="text-sm text-slate-300 leading-relaxed">
                                    {error.analysis}
                                </p>
                            </div>

                            <span
                                className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${error.fixable
                                    ? "bg-green-500/20 text-green-300"
                                    : "bg-red-500/20 text-red-300"
                                    }`}
                            >
                                {error.fixable ? "Fixable" : "Manual Fix"}
                            </span>
                        </div>
                    </div>

                    {/* Technical Metadata */}
                    <div className="bg-[#020617] border border-slate-800 rounded-2xl p-5">

                        <h3 className="font-semibold mb-4">
                            Technical Details
                        </h3>

                        <div className="space-y-4 text-sm">
                            {/* Status */}
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                <span className="text-slate-400">
                                    Status
                                </span>

                                <span className="text-green-400 font-medium capitalize">
                                    {error.status}
                                </span>
                            </div>

                            {/* Confidence */}
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                <span className="text-slate-400">
                                    Confidence
                                </span>

                                <span className="text-green-400 font-medium">
                                    {(error.confidence * 100).toFixed(0)}%
                                </span>
                            </div>

                            {/* Function */}
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                <span className="text-slate-400">
                                    Function
                                </span>

                                <span className="text-slate-200 font-medium">
                                    {error.function_name}()
                                </span>
                            </div>

                            {/* Line Number */}
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                <span className="text-slate-400">
                                    Line Number
                                </span>

                                <span className="text-slate-200 font-medium">
                                    {error.line_number}
                                </span>
                            </div>

                            {/* File Path */}
                            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
                                <span className="text-slate-400 whitespace-nowrap">
                                    File Path
                                </span>

                                <span className="text-slate-200 text-right break-all">
                                    {error.file_path}
                                </span>
                            </div>

                            {/* Repository */}
                            <div className="flex items-start justify-between gap-4">
                                <span className="text-slate-400 whitespace-nowrap">
                                    Repository
                                </span>

                                <span className="text-blue-400 text-right break-all">
                                    {error.repository.replace("https://", "")}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-5">
                        <button
                            className={`w-full px-4 py-3 rounded-xl text-sm font-medium transition flex items-center justify-center gap-2
        ${error.fixable
                                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                                }`}
                            disabled={!error.fixable}
                            onClick={() => handlePreviewChanges(error.log_id)}
                        >
                            <FileCode2 className="w-4 h-4" />

                            {error.fixable
                                ? "Preview Code Changes"
                                : "No AI Fix Available"}
                        </button>
                    </div>


                    {/* Divider */}
                    {index !== errorInsightData.length - 1 && (
                        <div className="border-b border-slate-800" />
                    )}
                </div>
            ))}
        </div>
    </div>)
}

export default ErrorInsight;