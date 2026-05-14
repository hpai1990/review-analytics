import {
    AreaChart,
    Area,
    ResponsiveContainer,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie
} from 'recharts';
import {
    LayoutDashboard,
    GitPullRequest,
    FolderGit2,
    Users
} from "lucide-react";

import './Dashboard.css';
export const Dashboard = () => {
    const data = [
        { name: 'May 12', coins: 420 },
        { name: 'May 19', coins: 580 },
        { name: 'May 26', coins: 760 },
        { name: 'Jun 2', coins: 640 },
        { name: 'Jun 9', coins: 890 },
    ];
    const repositoryData = [
        { name: "frontend-web", value: 1856, color: "#f163a1", fill: "#f163a1" },
        { name: "backend-api", value: 1247, color: "#3B82F6", fill: "#3B82F6" },
        { name: "mobile-app", value: 856, color: "#22C55E", fill: "#22C55E" },
        { name: "data-pipeline", value: 497, color: "#FACC15", fill: "#FACC15" },
        { name: "other", value: 400, color: "#D1D5DB", fill: "#D1D5DB" },
    ];
    const stats = [
        {
            title: 'Total PRs Reviewed',
            value: '128',
            change: '+18.7%',
            icon: '📄',
            color: 'bg-violet-100 text-violet-600',
        },
        {
            title: 'Total Bob Coins Used',
            value: '4,856',
            change: '+23.4%',
            icon: '🪙',
            color: 'bg-emerald-100 text-emerald-600',
        },
        {
            title: 'Avg. Coins per PR',
            value: '37.94',
            change: '+3.6%',
            icon: '📈',
            color: 'bg-amber-100 text-amber-600',
        },
        {
            title: 'Active Reviewers',
            value: '24',
            change: '+14.3%',
            icon: '👥',
            color: 'bg-blue-100 text-blue-600',
        },
    ];
    const menuItems = [
        {
            name: "Analytics",
            icon: LayoutDashboard,
        },
        {
            name: "Pull Requests",
            icon: GitPullRequest,
        },
        {
            name: "Repositories",
            icon: FolderGit2,
        },
        {
            name: "Reviewers",
            icon: Users,
        }
    ];

    const pullRequests = [
        {
            id: '#512',
            title: 'Add analytics tracking for dashboard events',
            repo: 'frontend-web',
            author: 'alice.dev',
            reviewers: ['JD', 'MK'],
            coins: 68,
            reviewedAt: 'Jun 11, 2024 10:24 AM',
        },
        {
            id: '#511',
            title: 'Fix user authentication edge case',
            repo: 'backend-api',
            author: 'john.doe',
            reviewers: ['SP', 'AD'],
            coins: 42,
            reviewedAt: 'Jun 11, 2024 9:15 AM',
        },
        {
            id: '#510',
            title: 'Improve loading skeleton for repo list',
            repo: 'frontend-web',
            author: 'maria.dev',
            reviewers: ['MK', 'RK'],
            coins: 31,
            reviewedAt: 'Jun 10, 2024 6:45 PM',
        },
        {
            id: '#509',
            title: 'Optimize query for analytics aggregation',
            repo: 'backend-api',
            author: 'sam.dev',
            reviewers: ['AD', 'SP'],
            coins: 87,
            reviewedAt: 'Jun 10, 2024 4:32 PM',
        },
        {
            id: '#508',
            title: 'Add dark mode support',
            repo: 'mobile-app',
            author: 'priya.dev',
            reviewers: ['RK', 'MK'],
            coins: 55,
            reviewedAt: 'Jun 10, 2024 11:08 AM',
        },
    ];

    return (
        <div className="min-h-screen bg-[#f7f8fc] flex text-slate-800">
            {/* Sidebar */}
            <aside className="w-72 bg-gradient-to-b from-[#08142f] to-[#091225] text-white flex flex-col justify-between p-6">
                <div>
                    <div className="flex items-center gap-3 mb-12">
                        <div className="h-11 w-11 rounded-full bg-yellow-400 flex items-center justify-center text-black font-bold">
                            B
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">CodeMedic</h1>
                        </div>
                    </div>

                    <div className="mb-8">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">
                            Overview
                        </p>

                        <nav className="space-y-2">
                            {menuItems.map((item, index) => {
                                const Icon = item.icon;

                                return (
                                    <button
                                        key={item.name}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${index === 0
                                            ? "bg-indigo-600 shadow-lg shadow-indigo-600/30"
                                            : "hover:bg-white/5"
                                            }`}
                                    >
                                        <Icon size={20} />

                                        <span>{item.name}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">
                            System
                        </p>
                        <nav className="space-y-2">
                            {['Settings', 'API Keys'].map((item) => (
                                <button
                                    key={item}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/5"
                                >
                                    <span>⚙️</span>
                                    <span>{item}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-indigo-500 flex items-center justify-center font-semibold">
                            AD
                        </div>
                        <div>
                            <p className="font-medium">Admin User</p>
                            <p className="text-sm text-slate-400">admin@codemedic.com</p>
                        </div>
                    </div>
                    <span className="text-slate-400">›</span>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h2 className="text-5xl font-bold tracking-tight">Analytics</h2>
                        <p className="text-slate-500 mt-2 text-lg">
                            Overview of PR reviews and Token $ usage
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="bg-white border border-slate-200 rounded-2xl px-5 py-3 shadow-sm text-slate-600">
                            May 12 – Jun 11, 2024
                        </button>
                        <button className="h-12 w-12 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center justify-center">
                            ↻
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 mb-3">{stat.title}</p>
                                    <h3 className="text-5xl font-bold tracking-tight">{stat.value}</h3>
                                    <div className="mt-4 text-sm text-emerald-600 font-medium">
                                        ↑ {stat.change}
                                        <span className="text-slate-400 font-normal ml-2">
                                            vs Apr 12 – May 11
                                        </span>
                                    </div>
                                </div>

                                <div
                                    className={`h-16 w-16 rounded-2xl flex items-center justify-center text-2xl ${stat.color}`}
                                >
                                    {stat.icon}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-semibold">Token $ Used Over Time</h3>
                            <button className="border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-600">
                                Daily
                            </button>
                        </div>
                        <div className="h-[80%] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient
                                            id="coins"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#6366F1"
                                                stopOpacity={0.3}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#6366F1"
                                                stopOpacity={0}
                                            />
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis dataKey="name" />

                                    <YAxis />

                                    <Tooltip />

                                    <Area
                                        type="monotone"
                                        dataKey="coins"
                                        stroke="#6366F1"
                                        fillOpacity={1}
                                        fill="url(#coins)"
                                        strokeWidth={3}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
                        <h3 className="text-2xl font-semibold mb-8">
                            Token $ by Repository
                        </h3>

                        <div className="flex items-center justify-between gap-6 h-[320px]">

                            {/* Pie Chart */}
                            <div className="w-[60%] h-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={repositoryData}
                                            cx="40%"
                                            cy="50%"
                                            innerRadius={30}
                                            outerRadius={150}
                                            paddingAngle={3}
                                            dataKey="value"
                                        />

                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Legend */}
                            <div className="w-1/2 space-y-5">
                                {repositoryData.map((repo) => (
                                    <div
                                        key={repo.name}
                                        className="flex items-center gap-4"
                                    >
                                        <div
                                            className="h-3 w-3 rounded-full"
                                            style={{ backgroundColor: repo.color }}
                                        />

                                        <span className="text-slate-700 font-medium min-w-[140px]">
                                            {repo.name}
                                        </span>

                                        <div className="text-sm text-slate-500">
                                            {repo.value.toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-hidden">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-semibold">Recently Reviewed Pull Requests</h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead>
                                <tr className="text-left text-slate-500 border-b border-slate-100">
                                    <th className="pb-4 font-medium">PR</th>
                                    <th className="pb-4 font-medium">Title</th>
                                    <th className="pb-4 font-medium">Repository</th>
                                    <th className="pb-4 font-medium">Author</th>
                                    <th className="pb-4 font-medium">Reviewer(s)</th>
                                    <th className="pb-4 font-medium">Token $ Used</th>
                                    <th className="pb-4 font-medium">Reviewed At</th>
                                    <th className="pb-4 font-medium">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {pullRequests.map((pr) => (
                                    <tr key={pr.id} className="border-b border-slate-100 last:border-0">
                                        <td className="py-5 text-indigo-600 font-semibold">{pr.id}</td>
                                        <td className="py-5 font-medium text-slate-700">{pr.title}</td>
                                        <td className="py-5 text-slate-600">{pr.repo}</td>
                                        <td className="py-5 text-slate-600">{pr.author}</td>
                                        <td className="py-5">
                                            <div className="flex items-center -space-x-2">
                                                {pr.reviewers.map((reviewer) => (
                                                    <div
                                                        key={reviewer}
                                                        className="h-9 w-9 rounded-full border-2 border-white bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-semibold"
                                                    >
                                                        {reviewer}
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="py-5 text-slate-700 font-medium">🪙 {pr.coins}</td>
                                        <td className="py-5 text-slate-500">{pr.reviewedAt}</td>
                                        <td className="py-5">
                                            <span className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium">
                                                Reviewed
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="pt-6 text-center">
                        <button className="text-indigo-600 font-semibold hover:underline">
                            View all Pull Requests →
                        </button>
                    </div>
                </div>
            </main >
        </div >
    );
}


export default Dashboard;

// Made with Bob
