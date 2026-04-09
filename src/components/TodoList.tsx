import React, { useState, useEffect } from 'react';
import { db } from '@/src/lib/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Todo } from '@/src/types';
import { TodoItem } from './TodoItem';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, ListTodo, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';

interface TodoListProps {
  user: User;
}

export function TodoList({ user }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'todos'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const todosData: Todo[] = [];
      querySnapshot.forEach((doc) => {
        todosData.push({ id: doc.id, ...doc.data() } as Todo);
      });
      setTodos(todosData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching todos:", error);
      toast.error("할 일을 불러오는데 실패했습니다.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      await addDoc(collection(db, 'todos'), {
        text: newTodo.trim(),
        completed: false,
        createdAt: serverTimestamp(),
        userId: user.uid
      });
      setNewTodo('');
      toast.success("새로운 할 일이 추가되었습니다.");
    } catch (error) {
      console.error("Error adding todo:", error);
      toast.error("할 일을 추가하는데 실패했습니다.");
    }
  };

  const handleToggleTodo = async (id: string, completed: boolean) => {
    try {
      await updateDoc(doc(db, 'todos', id), { completed });
    } catch (error) {
      console.error("Error updating todo:", error);
      toast.error("상태 변경에 실패했습니다.");
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'todos', id));
      toast.success("할 일이 삭제되었습니다.");
    } catch (error) {
      console.error("Error deleting todo:", error);
      toast.error("삭제에 실패했습니다.");
    }
  };

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <form onSubmit={handleAddTodo} className="flex gap-2">
        <Input
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="오늘의 할 일을 입력하세요..."
          className="rounded-xl h-12 shadow-sm focus-visible:ring-primary"
        />
        <Button type="submit" size="icon" className="h-12 w-12 rounded-xl shadow-md">
          <Plus className="h-6 w-6" />
        </Button>
      </form>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-muted-foreground">
            <ListTodo className="w-4 h-4" />
            <span className="text-sm font-medium">
              {todos.length}개의 할 일
            </span>
          </div>
          {todos.length > 0 && (
            <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {completedCount} / {todos.length} 완료
            </span>
          )}
        </div>

        <div className="min-h-[300px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground gap-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <p className="text-sm">불러오는 중...</p>
            </div>
          ) : todos.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-48 text-muted-foreground gap-4 border-2 border-dashed rounded-2xl"
            >
              <div className="p-4 bg-muted rounded-full">
                <ListTodo className="w-8 h-8 opacity-20" />
              </div>
              <p className="text-sm font-medium">할 일이 없습니다. 새로운 할 일을 추가해보세요!</p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggleTodo}
                  onDelete={handleDeleteTodo}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
