import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Clock, CheckCircle, AlertTriangle, RefreshCw, XCircle } from 'lucide-react';

export default function Borrowing() {
  const [activeTab, setActiveTab] = useState('current');
  const [borrowings, setBorrowings] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin' || user?.role === 'system_admin';

  useEffect(() => {
    if (activeTab === 'current' || activeTab === 'history') {
      fetchBorrowings();
    } else if (activeTab === 'reservation') {
      fetchReservations();
    } else if (activeTab === 'all' && isAdmin) {
      fetchAllBorrowings();
    }
  }, [activeTab]);

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/borrowings/my');
      if (activeTab === 'current') {
        setBorrowings(data.filter((b: any) => b.status === 'active' || b.status === 'renewed' || b.status === 'overdue'));
      } else {
        setBorrowings(data.filter((b: any) => b.status === 'returned'));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reservations/my');
      setReservations(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllBorrowings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/borrowings/all');
      setBorrowings(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (id: string) => {
    if (!confirm('确认归还此图书吗？')) return;
    try {
      const { data } = await api.put(`/borrowings/${id}/return`);
      alert(`归还成功！${data.fineAmount > 0 ? `需缴纳罚款: ${data.fineAmount}元` : ''}`);
      if (isAdmin && activeTab === 'all') fetchAllBorrowings();
      else fetchBorrowings();
    } catch (error: any) {
      alert(error.response?.data?.message || '归还失败');
    }
  };

  const handleRenew = async (id: string) => {
    try {
      await api.put(`/borrowings/${id}/renew`);
      alert('续借成功！');
      fetchBorrowings();
    } catch (error: any) {
      alert(error.response?.data?.message || '续借失败');
    }
  };

  const handleCancelReservation = async (id: string) => {
    if (!confirm('确认取消预约吗？')) return;
    try {
      await api.put(`/reservations/${id}/cancel`);
      alert('取消成功');
      fetchReservations();
    } catch (error: any) {
      alert(error.response?.data?.message || '取消失败');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700">借阅中</span>;
      case 'returned': return <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">已归还</span>;
      case 'overdue': return <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">已逾期</span>;
      case 'renewed': return <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">已续借</span>;
      default: return <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">借阅管理</h1>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('current')}
            className={`border-b-2 py-4 px-1 text-sm font-medium ${
              activeTab === 'current'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            当前借阅
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`border-b-2 py-4 px-1 text-sm font-medium ${
              activeTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            历史记录
          </button>
          <button
            onClick={() => setActiveTab('reservation')}
            className={`border-b-2 py-4 px-1 text-sm font-medium ${
              activeTab === 'reservation'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
          >
            我的预约
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('all')}
              className={`border-b-2 py-4 px-1 text-sm font-medium ${
                activeTab === 'all'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              所有借阅(管理)
            </button>
          )}
        </nav>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
           <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
        </div>
      ) : (
        <div className="rounded-xl bg-white shadow-sm overflow-hidden">
          {activeTab === 'reservation' ? (
             <table className="min-w-full divide-y divide-gray-200">
               <thead className="bg-gray-50">
                 <tr>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">图书</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">预约时间</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">过期时间</th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                   <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                 </tr>
               </thead>
               <tbody className="bg-white divide-y divide-gray-200">
                 {reservations.map((res) => (
                   <tr key={res.id}>
                     <td className="px-6 py-4 whitespace-nowrap">
                       <div className="flex items-center">
                         <div className="text-sm font-medium text-gray-900">{res.book.title}</div>
                       </div>
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       {new Date(res.reservationDate).toLocaleDateString()}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       {new Date(res.expireDate).toLocaleDateString()}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap">
                       <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                         res.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                       }`}>
                         {res.status}
                       </span>
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                       {res.status === 'active' && (
                         <button
                           onClick={() => handleCancelReservation(res.id)}
                           className="text-red-600 hover:text-red-900"
                         >
                           取消
                         </button>
                       )}
                     </td>
                   </tr>
                 ))}
                 {reservations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">暂无预约记录</td>
                    </tr>
                 )}
               </tbody>
             </table>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">图书</th>
                  {activeTab === 'all' && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">借阅人</th>}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">借阅日期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">应还日期</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {borrowings.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{item.book.title}</div>
                          <div className="text-sm text-gray-500">{item.book.isbn}</div>
                        </div>
                      </div>
                    </td>
                    {activeTab === 'all' && (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.user?.name} ({item.user?.username})
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.borrowDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      {(item.status === 'active' || item.status === 'renewed' || item.status === 'overdue') && (
                        <>
                          <button
                            onClick={() => handleRenew(item.id)}
                            className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                            disabled={item.renewCount > 0 || item.status === 'overdue'}
                          >
                            续借
                          </button>
                          <button
                            onClick={() => handleReturn(item.id)}
                            className="text-green-600 hover:text-green-900"
                          >
                            归还
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {borrowings.length === 0 && (
                    <tr>
                      <td colSpan={activeTab === 'all' ? 6 : 5} className="px-6 py-8 text-center text-gray-500">暂无借阅记录</td>
                    </tr>
                 )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
