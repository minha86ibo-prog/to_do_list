import { useState, useEffect } from 'react';
import { auth } from '@/src/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Auth } from './components/Auth';
import { TodoList } from './components/TodoList';
import { Toaster } from '@/components/ui/sonner';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Sparkles } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <CheckCircle2 className="w-12 h-12 text-primary opacity-20" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] selection:bg-primary/10">
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container max-w-4xl mx-auto h-16 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg shadow-lg shadow-primary/20">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Intuitive Todo
            </h1>
          </div>
          <Auth user={user} />
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {user ? (
            <motion.div
              key="todo-list"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2 mb-12">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-xs font-bold uppercase tracking-wider"
                >
                  <Sparkles className="w-3 h-3" />
                  Welcome back, {user.displayName?.split(' ')[0]}
                </motion.div>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  오늘의 할 일은 무엇인가요?
                </h2>
                <p className="text-muted-foreground">
                  당신의 하루를 더 생산적으로 만들어보세요.
                </p>
              </div>
              <TodoList user={user} />
            </motion.div>
          ) : (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center py-20 text-center space-y-8"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-full" />
                <div className="relative bg-white p-6 rounded-3xl shadow-2xl border border-primary/5">
                  <CheckCircle2 className="w-16 h-16 text-primary" />
                </div>
              </div>
              <div className="space-y-4 max-w-md">
                <h2 className="text-4xl font-extrabold tracking-tight">
                  더 스마트하게,<br />더 직관적으로.
                </h2>
                <p className="text-lg text-muted-foreground">
                  Intuitive Todo와 함께라면 복잡한 일정도 간단해집니다.
                  지금 바로 구글 계정으로 시작하세요.
                </p>
              </div>
              <Auth user={user} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 border-t mt-20">
        <div className="container max-w-4xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026 Intuitive Todo. All rights reserved.</p>
        </div>
      </footer>
      <Toaster position="top-center" richColors />
    </div>
  );
}
