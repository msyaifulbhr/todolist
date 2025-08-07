'use client';

import { useState } from 'react';
import { TaskItem } from './task-item';
import type { Task } from '@/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ListX } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id:string) => void;
  onReorder: (draggedId: string, targetId: string) => void;
}

export function TaskList({ tasks, onToggleComplete, onEdit, onDelete, onReorder }: TaskListProps) {
  const [draggedItem, setDraggedItem] = useState<Task | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, task: Task) => {
    setDraggedItem(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetTask: Task) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.id === targetTask.id) {
      setDraggedItem(null);
      return;
    }
    onReorder(draggedItem.id, targetTask.id);
    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <div className="text-center text-muted-foreground">
          <ListX className="h-12 w-12 mx-auto mb-4" />
          <h3 className="text-lg font-semibold">No Tasks Found</h3>
          <p>Try adding a new task or adjusting your filters.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task.id}
          draggable
          onDragStart={(e) => handleDragStart(e, task)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, task)}
          onDragEnd={handleDragEnd}
          className={cn("transition-all", draggedItem?.id === task.id ? "opacity-50" : "opacity-100")}
        >
          <TaskItem
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
            isDragging={draggedItem?.id === task.id}
          />
        </div>
      ))}
    </div>
  );
}
