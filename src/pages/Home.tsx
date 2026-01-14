import { BookOpen, Users, Clock, AlertCircle } from "lucide-react";

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`rounded-full p-3 ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
    <div className="mt-4 flex items-center text-sm">
      <span className="font-medium text-green-600">{trend}</span>
      <span className="ml-2 text-gray-500">较上月</span>
    </div>
  </div>
);

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">仪表盘</h1>
        <p className="text-sm text-gray-500">欢迎回来，今天是 2026年1月14日</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="馆藏图书"
          value="12,450"
          icon={BookOpen}
          color="bg-blue-500"
          trend="+5.2%"
        />
        <StatCard
          title="注册读者"
          value="3,200"
          icon={Users}
          color="bg-green-500"
          trend="+12.5%"
        />
        <StatCard
          title="今日借阅"
          value="145"
          icon={Clock}
          color="bg-orange-500"
          trend="-2.4%"
        />
        <StatCard
          title="逾期未还"
          value="28"
          icon={AlertCircle}
          color="bg-red-500"
          trend="+4.1%"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-900">热门借阅排行</h2>
          <div className="space-y-4">
            {[
              { title: "三体：死神永生", author: "刘慈欣", count: 320 },
              { title: "百年孤独", author: "加西亚·马尔克斯", count: 285 },
              { title: "活着", author: "余华", count: 260 },
              { title: "人类简史", author: "尤瓦尔·赫拉利", count: 245 },
              { title: "解忧杂货店", author: "东野圭吾", count: 230 },
            ].map((book, i) => (
              <div key={i} className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex items-center gap-4">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${i < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900">{book.title}</p>
                    <p className="text-xs text-gray-500">{book.author}</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-600">{book.count} 次</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-900">近期借阅动态</h2>
          <div className="space-y-4">
             {[
              { user: "张三", action: "借阅了", book: "Java编程思想", time: "10分钟前" },
              { user: "李四", action: "归还了", book: "设计模式", time: "25分钟前" },
              { user: "王五", action: "预约了", book: "深入理解计算机系统", time: "40分钟前" },
              { user: "赵六", action: "借阅了", book: "Python编程：从入门到实践", time: "1小时前" },
              { user: "孙七", action: "归还了", book: "算法导论", time: "2小时前" },
            ].map((log, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-blue-500"></div>
                <div>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{log.user}</span> {log.action} <span className="font-medium text-blue-600">《{log.book}》</span>
                  </p>
                  <p className="text-xs text-gray-500">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
