import { GitPullRequest } from "lucide-react";

interface PreviewCodeChangesProps {
    logId: string;
}

const PreviewCodeChanges = ({ logId }: PreviewCodeChangesProps) => {
    const previewCodeChangesData = {
        "log_id": "log-fc333943",
        "fix_generated": true,
        "fix": {
            "analysis_id": "log-fc333943",
            "file_path": "/app/consumer/billing_consumer.py",
            "file_changes": [
                {
                    "file_path": "/app/consumer/billing_consumer.py",
                    "original_code": "def start(self):\n    \"\"\"Start consuming messages from Kafka topic.\"\"\"\n    logger.info(f\"Subscribed to topic: {self.topic}\")\n    logger.info(\"Consumer started. Waiting for messages...\")\n    \n    try:\n        while self.running:\n            msg = self.consumer.poll(timeout=1.0)\n            \n            if msg is None:\n                continue\n            \n            if msg.error():\n                raise KafkaException(msg.error())\n            \n            # Process the message\n            self._process_message(msg)\n            \n    except KeyboardInterrupt:\n        logger.info(\"Stopping consumer...\")\n    finally:\n        self._print_final_report()\n        self.consumer.close()\n        logger.info(\"Consumer stopped\")",
                    "fixed_code": "def start(self):\n    \"\"\"Start consuming messages from Kafka topic.\"\"\"\n    logger.info(f\"Subscribed to topic: {self.topic}\")\n    logger.info(\"Consumer started. Waiting for messages...\")\n    \n    try:\n        while self.running:\n            msg = self.consumer.poll(timeout=1.0)\n            \n            if msg is None:\n                continue\n            \n            if msg.error():\n                from confluent_kafka import KafkaError\n                if msg.error().code() == KafkaError.UNKNOWN_TOPIC_OR_PART:\n                    logger.error(f\"Topic '{self.topic}' does not exist or is not available. \"\n                               f\"Please ensure the topic is created before starting the consumer.\")\n                    logger.info(\"Waiting for topic to become available...\")\n                    time.sleep(5)\n                    continue\n                else:\n                    raise KafkaException(msg.error())\n            \n            # Process the message\n            self._process_message(msg)\n            \n    except KeyboardInterrupt:\n        logger.info(\"Stopping consumer...\")\n    finally:\n        self._print_final_report()\n        self.consumer.close()\n        logger.info(\"Consumer stopped\")"
                }
            ],
            "original_code": "def start(self):\n    \"\"\"Start consuming messages from Kafka topic.\"\"\"\n    logger.info(f\"Subscribed to topic: {self.topic}\")\n    logger.info(\"Consumer started. Waiting for messages...\")\n    \n    try:\n        while self.running:\n            msg = self.consumer.poll(timeout=1.0)\n            \n            if msg is None:\n                continue\n            \n            if msg.error():\n                raise KafkaException(msg.error())\n            \n            # Process the message\n            self._process_message(msg)\n            \n    except KeyboardInterrupt:\n        logger.info(\"Stopping consumer...\")\n    finally:\n        self._print_final_report()\n        self.consumer.close()\n        logger.info(\"Consumer stopped\")",
            "fixed_code": "def start(self):\n    \"\"\"Start consuming messages from Kafka topic.\"\"\"\n    logger.info(f\"Subscribed to topic: {self.topic}\")\n    logger.info(\"Consumer started. Waiting for messages...\")\n    \n    try:\n        while self.running:\n            msg = self.consumer.poll(timeout=1.0)\n            \n            if msg is None:\n                continue\n            \n            if msg.error():\n                from confluent_kafka import KafkaError\n                if msg.error().code() == KafkaError.UNKNOWN_TOPIC_OR_PART:\n                    logger.error(f\"Topic '{self.topic}' does not exist or is not available. \"\n                               f\"Please ensure the topic is created before starting the consumer.\")\n                    logger.info(\"Waiting for topic to become available...\")\n                    time.sleep(5)\n                    continue\n                else:\n                    raise KafkaException(msg.error())\n            \n            # Process the message\n            self._process_message(msg)\n            \n    except KeyboardInterrupt:\n        logger.info(\"Stopping consumer...\")\n    finally:\n        self._print_final_report()\n        self.consumer.close()\n        logger.info(\"Consumer stopped\")",
            "explanation": "The error occurs because the Kafka consumer is attempting to subscribe to a topic 'mobile-usage' that doesn't exist on the broker. Instead of immediately raising an exception and crashing, the fix implements graceful error handling:\n\n1. **Error Detection**: Check specifically for UNKNOWN_TOPIC_OR_PART error code\n2. **Graceful Degradation**: Log a descriptive error message instead of crashing\n3. **Retry Logic**: Wait 5 seconds and continue polling, allowing time for the topic to be created\n4. **Preserve Other Errors**: Still raise exceptions for other Kafka errors that require immediate attention\n\nThis approach allows the consumer to wait for the topic to become available (e.g., if it's being created by another process) rather than failing immediately. The consumer will continue to attempt connection while logging helpful messages.",
            "commit_message": "fix: handle missing Kafka topic gracefully with retry logic\n\nAdd error handling for UNKNOWN_TOPIC_OR_PART to prevent consumer crash\nwhen topic doesn't exist. Consumer now logs error and retries every 5\nseconds instead of raising exception immediately.\n\nFixes issue where billing_consumer crashes on startup if 'mobile-usage'\ntopic hasn't been created yet.",
            "pr_description": "## Problem\nThe billing consumer crashes immediately with `KafkaException: UNKNOWN_TOPIC_OR_PART` when the 'mobile-usage' topic doesn't exist on the Kafka broker. This causes repeated failures and prevents the consumer from starting successfully.\n\n## Solution\nImplemented graceful error handling for missing Kafka topics:\n- Detect `UNKNOWN_TOPIC_OR_PART` error specifically\n- Log descriptive error message instead of crashing\n- Retry connection every 5 seconds to allow topic creation\n- Preserve exception raising for other critical Kafka errors\n\n## Changes\n- Modified `start()` method in `/app/consumer/billing_consumer.py` (line 201)\n- Added conditional error handling for topic availability\n- Added retry logic with 5-second delay\n- Improved logging for better observability\n\n## Benefits\n- Consumer no longer crashes when topic is temporarily unavailable\n- Allows time for infrastructure setup (topic creation)\n- Better error messages for debugging\n- Maintains stability in distributed system startup scenarios\n\n## Testing Recommendations\nSee test suggestions below for comprehensive validation.",
            "test_suggestions": [
                "Test consumer behavior when Kafka topic doesn't exist at startup - verify it logs error and retries without crashing",
                "Test consumer successfully connects once topic is created during retry period",
                "Test consumer still raises exceptions for other Kafka errors (e.g., authentication failures, broker unavailable)",
                "Test consumer processes messages correctly after successful connection following retries",
                "Integration test: Start consumer before creating topic, create topic after 10 seconds, verify consumer begins processing",
                "Test consumer gracefully handles topic deletion while running",
                "Verify log messages are clear and actionable for operations team"
            ]
        },
        "detected_file_path": "/app/consumer/billing_consumer.py",
        "next_steps": [
            "Review the proposed fix",
            "Target file: /app/consumer/billing_consumer.py",
            "Create pull request automatically using POST /api/v1/pr/create/{log_id}"
        ]
    }
    const handleCreatePullRequest = (logId: string) => {
        console.log("Creating PR for:", logId);
    };
    return (
        <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-semibold">
                        Preview Code Changes And Raise PR
                    </h2>

                    <p className="text-slate-400 text-sm mt-1">
                        AI-generated fix preview
                    </p>
                </div>

                <span
                    className={`text-sm px-4 py-2 rounded-xl border ${previewCodeChangesData.fix_generated
                        ? "bg-green-500/10 border-green-500/20 text-green-400"
                        : "bg-red-500/10 border-red-500/20 text-red-400"
                        }`}
                >
                    {previewCodeChangesData.fix_generated
                        ? "Fix Generated"
                        : "Fix Failed"}
                </span>
            </div>

            {/* File Details */}
            <div className="bg-[#020617] border border-slate-800 rounded-2xl p-5 mb-5">
                <div className="space-y-4 text-sm">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <span className="text-slate-400">
                            Analysis ID
                        </span>

                        <span className="text-slate-200">
                            {previewCodeChangesData.log_id}
                        </span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                        <span className="text-slate-400">
                            Detected File
                        </span>

                        <span className="text-blue-400 text-right break-all">
                            {
                                previewCodeChangesData.detected_file_path
                            }
                        </span>
                    </div>
                </div>
            </div>

            {/* Explanation */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-5 mb-5">
                <h3 className="text-blue-400 font-semibold mb-3">
                    AI Fix Explanation
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {
                        previewCodeChangesData.fix
                            .explanation
                    }
                </p>
            </div>

            {/* Code Comparison */}
            <div className="space-y-6 mb-5">
                {previewCodeChangesData.fix.file_changes.map(
                    (fileChange, index) => (
                        <div
                            key={index}
                            className="bg-[#020617] border border-slate-800 rounded-2xl p-5"
                        >
                            {/* File Path */}
                            <div className="flex items-center justify-between mb-5 border-b border-slate-800 pb-4">
                                <div>
                                    <p className="text-slate-400 text-sm mb-1">
                                        Modified File
                                    </p>

                                    <p className="text-slate-200 font-medium break-all">
                                        {fileChange.file_path}
                                    </p>
                                </div>

                                <span className="bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs px-3 py-2 rounded-xl">
                                    Change #{index + 1}
                                </span>
                            </div>

                            {/* Original vs Fixed */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                                {/* Original Code */}
                                <div className="border border-red-500/20 rounded-2xl overflow-hidden">
                                    <div className="px-4 py-3 border-b border-slate-800 bg-red-500/10">
                                        <span className="text-red-400 text-sm font-medium">
                                            Original Code
                                        </span>
                                    </div>

                                    <pre className="p-4 text-sm text-red-300 overflow-x-auto font-mono whitespace-pre-wrap">
                                        {fileChange.original_code}
                                    </pre>
                                </div>

                                {/* Fixed Code */}
                                <div className="border border-green-500/20 rounded-2xl overflow-hidden">
                                    <div className="px-4 py-3 border-b border-slate-800 bg-green-500/10">
                                        <span className="text-green-400 text-sm font-medium">
                                            Fixed Code
                                        </span>
                                    </div>

                                    <pre className="p-4 text-sm text-green-300 overflow-x-auto font-mono whitespace-pre-wrap">
                                        {fileChange.fixed_code}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>

            {/* Testing Suggestions */}
            <div className="bg-[#020617] border border-slate-800 rounded-2xl p-5">
                <h3 className="font-semibold mb-4">
                    Recommended Tests
                </h3>

                <div className="space-y-3">
                    {previewCodeChangesData.fix.test_suggestions.map(
                        (test, index) => (
                            <div
                                key={index}
                                className="flex gap-3"
                            >
                                <div className="w-2 h-2 rounded-full bg-blue-400 mt-2" />

                                <p className="text-sm text-slate-300 leading-relaxed">
                                    {test}
                                </p>
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* PR Description */}
            <div className="bg-[#020617] border border-slate-800 rounded-2xl p-5 mt-5">
                <h3 className="font-semibold mb-3">
                    Pull Request Description
                </h3>

                <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
                    <p className="text-green-400 font-mono text-sm whitespace-pre-line">
                        {
                            previewCodeChangesData.fix
                                .pr_description
                        }
                    </p>
                </div>
            </div>

            {/* Commit Message */}
            <div className="bg-[#020617] border border-slate-800 rounded-2xl p-5 mt-5">
                <h3 className="font-semibold mb-3">
                    Suggested Commit Message
                </h3>

                <div className="bg-[#0B1120] border border-slate-800 rounded-xl p-4">
                    <p className="text-green-400 font-mono text-sm whitespace-pre-line">
                        {
                            previewCodeChangesData.fix
                                .commit_message
                        }
                    </p>
                </div>
            </div>
            {/* Create Pull Request Button */}
            <div className="mt-6">
                <button
                    onClick={() => handleCreatePullRequest(logId)}
                    className="w-full bg-green-600 hover:bg-green-700 transition-all duration-200 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-green-900/20"
                >
                    <GitPullRequest className="w-5 h-5" />

                    Create Pull Request
                </button>

                <p className="text-slate-500 text-xs text-center mt-3">
                    This will automatically create a pull request with the generated fix.
                </p>
            </div>
        </div>
    );
};
export default PreviewCodeChanges;