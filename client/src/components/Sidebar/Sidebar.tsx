import { url } from 'inspector';
import logo from '../../assets/codemedic-icon.png';
import {
    LayoutDashboard,
    PackageSearch,
    FolderGit2,
    Users,

} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        {
            name: "Analytics",
            icon: LayoutDashboard,
            url: "/"
        },
        {
            name: "Error Log Analysis",
            icon: PackageSearch,
            url: "/errorlog-analysis"
        },
        {
            name: "Repositories",
            icon: FolderGit2,
            url: "/repositories"
        },
        {
            name: "Reviewers",
            icon: Users,
            url: "/reviewers"
        }
    ];
    const redirectToPage = (pageUrl: string) => {
        console.log(`Redirecting to ${pageUrl}`);
        navigate(pageUrl);
    }
    return (<aside className="w-72 bg-gradient-to-b from-[#020617] to-[#0F172A] border-r border-slate-800 text-white flex flex-col justify-between p-6">
        <div>
            <div className="flex items-center gap-3 mb-12">
                <div className="h-12 w-12 rounded-2xl bg-black flex items-center justify-center overflow-hidden shadow-lg shadow-black/20">
                    <img
                        src={logo}
                        alt="CodeMedic Logo"
                        className="h-full w-full object-cover rounded-full"
                    />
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
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${location.pathname === item.url
                                    ? "bg-indigo-600 shadow-lg shadow-indigo-600/30"
                                    : "hover:bg-slate-800"
                                    }`}
                                onClick={() => redirectToPage(item.url)}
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
    </aside>)
};
export default Sidebar;