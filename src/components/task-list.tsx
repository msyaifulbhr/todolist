'use client';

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
}

export function TaskList({ tasks, onToggleComplete, onEdit, onDelete }: TaskListProps) {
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
        <div key={task.id}>
          <TaskItem
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
