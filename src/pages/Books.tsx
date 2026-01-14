import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Search, Filter, BookOpen, Clock, AlertCircle, Heart, Share2, Star, MoreHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function Books() {
  const [books, setBooks] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    fetchBooks();
    fetchCategories();
  }, [search, selectedCategory]);

  const fetchBooks = async () => {
    try {
      const params: any = {};
      if (search) params.keyword = search;
      if (selectedCategory) params.category = selectedCategory;
      
      const { data } = await api.get('/books', { params });
      setBooks(data.data);
    } catch (error) {
      console.error('Failed to fetch books', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories', error);
    }
  };

  const handleBorrow = async (bookId: string) => {
    try {
      await api.post('/borrowings', { bookId });
      alert('借阅成功！');
      fetchBooks(); // 刷新库存
      setSelectedBook(null);
    } catch (error: any) {
      alert(error.response?.data?.message || '借阅失败');
    }
  };

  const handleReserve = async (bookId: string) => {
    try {
      await api.post('/reservations', { bookId });
      alert('预约成功！');
      setSelectedBook(null);
    } catch (error: any) {
      alert(error.response?.data?.message || '预约失败');
    }
  };

  return (
    <div className="space-y-8 p-2">
      {/* Header Section */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">图书馆藏</h1>
          <p className="mt-2 text-slate-500">探索我们丰富的图书资源，开启您的阅读之旅</p>
        </div>
        
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative group">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="搜索书名、作者、ISBN..."
              className="h-10 w-full sm:w-64 rounded-full border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none ring-offset-2 transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
            <select
              className="h-10 w-full sm:w-40 appearance-none rounded-full border border-slate-200 bg-white pl-10 pr-8 text-sm outline-none ring-offset-2 transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 cursor-pointer hover:bg-slate-50"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">所有分类</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Book Grid */}
      <motion.div 
        layout
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
      >
        <AnimatePresence>
          {books.map((book, index) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              key={book.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer ring-1 ring-slate-100"
              onClick={() => setSelectedBook(book)}
            >
              {/* Cover Image */}
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-slate-100">
                {book.coverImage ? (
                  <img 
                    src={book.coverImage} 
                    alt={book.title} 
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 text-slate-400">
                    <BookOpen className="h-16 w-16 mb-2 opacity-30 text-indigo-300" />
                    <span className="text-xs font-bold uppercase tracking-widest text-indigo-200">No Cover</span>
                  </div>
                )}
                
                {/* Gradient Overlay for better text readability if needed */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Status Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold shadow-sm backdrop-blur-md transition-colors ${
                    book.availableCopies > 0 
                      ? 'bg-emerald-500/90 text-white ring-1 ring-emerald-400/50' 
                      : 'bg-rose-500/90 text-white ring-1 ring-rose-400/50'
                  }`}>
                    {book.availableCopies > 0 ? '可借阅' : '需预约'}
                  </span>
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center">
                   <button className="rounded-full bg-white/20 p-3 text-white backdrop-blur-sm hover:bg-white/40 transition-colors">
                     <MoreHorizontal className="h-6 w-6" />
                   </button>
                </div>
              </div>
              
              {/* Info */}
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                  <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-medium">
                    {book.category?.name || '未分类'}
                  </span>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span>4.8</span>
                  </div>
                </div>
                
                <h3 className="mb-1 text-lg font-bold text-slate-900 line-clamp-1" title={book.title}>
                  {book.title}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-1 mb-4">{book.author}</p>
                
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                   <div className="flex gap-2">
                     <button className="text-slate-400 hover:text-red-500 transition-colors" onClick={(e) => e.stopPropagation()}>
                       <Heart className="h-5 w-5" />
                     </button>
                     <button className="text-slate-400 hover:text-blue-500 transition-colors" onClick={(e) => e.stopPropagation()}>
                       <Share2 className="h-5 w-5" />
                     </button>
                   </div>
                   <span className="text-xs font-medium text-slate-400">
                     库存: {book.availableCopies}
                   </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      
      {loading && (
        <div className="flex h-60 items-center justify-center">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-slate-100"></div>
            <div className="absolute top-0 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          </div>
        </div>
      )}
      
      {!loading && books.length === 0 && (
        <div className="flex h-60 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
          <div className="rounded-full bg-white p-4 shadow-sm">
            <BookOpen className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="mt-4 text-lg font-medium text-slate-900">未找到相关图书</h3>
          <p className="mt-1 text-slate-500">尝试更换搜索关键词或分类</p>
        </div>
      )}

      {/* Book Details Modal */}
      <Dialog open={!!selectedBook} onOpenChange={(open) => !open && setSelectedBook(null)}>
        <DialogContent className="max-w-3xl overflow-hidden p-0 sm:rounded-2xl gap-0">
          {selectedBook && (
            <div className="flex flex-col md:flex-row h-full">
              {/* Left: Image */}
              <div className="relative h-64 w-full md:h-auto md:w-2/5 bg-slate-100">
                 {selectedBook.coverImage ? (
                    <img 
                      src={selectedBook.coverImage} 
                      alt={selectedBook.title} 
                      className="h-full w-full object-cover" 
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400 bg-slate-200">
                      <BookOpen className="h-16 w-16" />
                    </div>
                  )}
              </div>

              {/* Right: Info */}
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <div className="mb-auto">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                      {selectedBook.category?.name}
                    </span>
                    <span className="text-xs text-slate-400">ISBN: {selectedBook.isbn}</span>
                  </div>
                  
                  <DialogHeader className="text-left mb-4">
                    <DialogTitle className="text-2xl font-bold text-slate-900">{selectedBook.title}</DialogTitle>
                    <div className="text-base text-slate-600 font-medium">{selectedBook.author}</div>
                  </DialogHeader>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <div className="text-xs text-slate-500 mb-1">出版社</div>
                      <div className="text-sm font-medium text-slate-900">{selectedBook.publisher || '未知'}</div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <div className="text-xs text-slate-500 mb-1">出版日期</div>
                      <div className="text-sm font-medium text-slate-900">
                        {selectedBook.publishDate ? new Date(selectedBook.publishDate).toLocaleDateString() : '未知'}
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-slate-900 mb-2">简介</h4>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">
                      {selectedBook.description || '暂无简介...'}
                    </p>
                  </div>
                </div>

                <DialogFooter className="mt-6 sm:justify-between items-center gap-4 border-t pt-6">
                   <div className="flex items-center gap-2 text-sm">
                      <span className={`inline-block h-2.5 w-2.5 rounded-full ${selectedBook.availableCopies > 0 ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                      <span className="text-slate-600">
                        {selectedBook.availableCopies > 0 ? `库存充足 (${selectedBook.availableCopies}本)` : '暂时缺货'}
                      </span>
                   </div>
                   
                   <div className="flex gap-3 w-full sm:w-auto">
                      {selectedBook.availableCopies > 0 ? (
                        <button
                          onClick={() => handleBorrow(selectedBook.id)}
                          className="flex-1 sm:flex-none rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 hover:bg-blue-500 hover:shadow-blue-500/40 transition-all active:scale-95"
                        >
                          立即借阅
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReserve(selectedBook.id)}
                          className="flex-1 sm:flex-none rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 hover:bg-orange-600 hover:shadow-orange-500/40 transition-all active:scale-95"
                        >
                          预约排队
                        </button>
                      )}
                   </div>
                </DialogFooter>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
