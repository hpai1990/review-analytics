import React, { useState } from "react";
import {
    UploadCloud,
    Search,
    Sparkles,
    FileCode2,
    GitPullRequest
} from "lucide-react";
import Sidebar from "../Sidebar";
import ErrorInsight from "../ErrorInsights";
import PreviewCodeChanges from "../PreviewCodeChanges";

const ErrorLogAnalysis = () => {
    const [analysisComplete, setAnalysisComplete] = useState(false);
    const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

    const handlePreviewChanges = (logId: string) => {
        setSelectedLogId(logId);
    };

    const steps = [
        {
            title: "Upload",
            icon: UploadCloud,
        },
        {
            title: "Analyze",
            icon: Search,
        },
        {
            title: "Generate Fix",
            icon: Sparkles,
        },
        {
            title: "Preview",
            icon: FileCode2,
        },
        {
            title: "Create PR",
            icon: GitPullRequest,
        },
    ];

    const handleStartAnalysis = () => {
        setAnalysisComplete(true);
    };

    return (
        <div className="min-h-screen flex bg-[#020617] text-white">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="p-6 lg:p-8">
                    {/* Header */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">
                        <div>
                            <h1 className="text-4xl font-bold tracking-tight">
                                Error Log Analysis
                            </h1>

                            <p className="text-slate-400 mt-2 max-w-3xl">
                                Upload application logs and repository URLs to
                                analyze issues, generate AI fixes, and create
                                pull requests automatically.
                            </p>
                        </div>
                    </div>

                    {/* Progress Steps */}
                    <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 mb-6">
                        <div className="flex items-center justify-between overflow-x-auto">
                            {steps.map((step, idx) => {
                                const Icon = step.icon;
                                const isLast = idx === steps.length - 1;

                                return (
                                    <React.Fragment key={idx}>
                                        {/* Step */}
                                        <div className="flex flex-col items-center text-center min-w-[120px] relative z-10">
                                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-3">
                                                <Icon className="w-6 h-6 text-blue-400" />
                                            </div>

                                            <h3 className="font-medium text-sm">
                                                {step.title}
                                            </h3>
                                        </div>

                                        {/* Connecting Line */}
                                        {!isLast && (
                                            <div className="flex-1 h-[2px] bg-slate-700 mx-2 relative top-[-14px] min-w-[40px]" />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </div>

                    {/* Upload + Repository Section */}
                    <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 h-full flex flex-col justify-between">
                        <div>
                            <div className="flex items-center gap-4 mb-5">
                                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                    <Sparkles className="w-6 h-6 text-blue-400" />
                                </div>

                                <h2 className="text-xl font-semibold">
                                    Start AI Analysis
                                    <p className="text-slate-400 leading-relaxed text-sm">
                                        Analyze uploaded logs and repository source code to detect root
                                        causes, generate fixes, and prepare pull requests automatically.
                                    </p>
                                </h2>

                            </div>



                            {/* Status */}
                            <div className="mt-6 flex flex-col lg:flex-row gap-4">
                                {/* Upload Box */}
                                <div className="flex-1 flex items-center justify-between bg-[#020617] border border-slate-800 rounded-2xl px-4 py-4 gap-4">
                                    <div>
                                        <p className="text-slate-300">
                                            Drag and drop your log file here
                                        </p>

                                        <p className="text-slate-500 text-sm mt-1">
                                            or choose a file manually
                                        </p>
                                    </div>

                                    <button className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-xl font-medium transition whitespace-nowrap">
                                        Choose File
                                    </button>
                                </div>

                                {/* Repository URL */}
                                <input
                                    type="text"
                                    placeholder="https://github.com/your-org/repository.git"
                                    className="flex-1 bg-[#0F172A] border border-slate-700 rounded-2xl px-4 py-4 outline-none focus:border-blue-500"
                                />
                            </div>
                            <button
                                onClick={handleStartAnalysis}
                                className="w-full mt-8 bg-blue-600 hover:bg-blue-700 transition-all duration-200 py-4 rounded-2xl font-semibold shadow-lg flex items-center justify-center gap-2"
                            >
                                <Sparkles className="w-5 h-5" />
                                Start Analysis
                            </button>
                        </div>


                    </div>

                    {/* Bottom Cards */}
                    {analysisComplete && (
                        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 mt-6">
                            {/* Error Insights - 40% */}
                            <div className="xl:col-span-2">
                                <ErrorInsight onPreviewChanges={handlePreviewChanges} />
                            </div>

                            {/* Preview Changes And Raise PR - 60% */}
                            {selectedLogId && (
                                <div className="xl:col-span-3">
                                    <PreviewCodeChanges logId={selectedLogId} />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ErrorLogAnalysis;