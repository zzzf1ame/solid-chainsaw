import { Link, useLocation } from "react-router-dom";
import { Book, Users, Repeat, LayoutDashboard, Settings, LogOut, Library } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { icon: LayoutDashboard, label: "首页", path: "/" },
  { icon: Book, label: "图书管理", path: "/books" },
  { icon: Repeat, label: "借阅管理", path: "/borrowing" },
  { icon: Users, label: "用户管理", path: "/users" },
  { icon: Settings, label: "系统设置", path: "/settings" },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="flex h-screen w-64 flex-col bg-slate-900 text-white">
      <div className="flex items-center gap-2 px-6 py-6">
        <Library className="h-8 w-8 text-blue-400" />
        <span className="text-xl font-bold">图书管理系统</span>
      </div>
      
      <nav className="flex-1 px-4 py-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-4 py-3 transition-colors",
                    isActive 
                      ? "bg-blue-600 text-white" 
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-slate-800 p-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
          <LogOut className="h-5 w-5" />
          <span>退出登录</span>
        </button>
      </div>
    </div>
  );
}
