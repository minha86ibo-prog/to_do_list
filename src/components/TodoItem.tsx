import React from 'react';
import { Todo } from '@/src/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onDelete }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "flex items-center justify-between p-4 mb-2 rounded-xl border bg-card transition-all duration-200",
        todo.completed ? "opacity-60 bg-muted/50" : "hover:border-primary/50 hover:shadow-sm"
      )}
    >
      <div className="flex items-center gap-3 flex-1">
        <Checkbox
          id={todo.id}
          checked={todo.completed}
          onCheckedChange={(checked) => onToggle(todo.id, checked as boolean)}
          className="h-5 w-5 rounded-full"
        />
        <label
          htmlFor={todo.id}
          className={cn(
            "text-sm font-medium leading-none cursor-pointer select-none transition-all",
            todo.completed && "line-through text-muted-foreground"
          )}
        >
          {todo.text}
        </label>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(todo.id)}
        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full h-8 w-8"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}
