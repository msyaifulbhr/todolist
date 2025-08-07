'use client';

import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  isDragging: boolean;
}

export function TaskItem({ task, onToggleComplete, onEdit, onDelete, isDragging }: TaskItemProps) {
  return (
    <Card className={cn(
      "w-full transition-shadow duration-200 will-change-transform",
      isDragging ? "shadow-2xl scale-105 z-10" : "shadow-sm hover:shadow-lg",
      task.completed ? "bg-card/70" : "bg-card"
    )}>
      <CardContent className="p-4 flex items-center gap-4">
        <div className="cursor-grab touch-none" aria-label="Drag to reorder">
          <GripVertical className="h-5 w-5 text-muted-foreground" />
        </div>
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={() => onToggleComplete(task.id)}
          aria-labelledby={`task-title-${task.id}`}
        />
        <div className="flex-grow overflow-hidden">
          <label
            id={`task-title-${task.id}`}
            htmlFor={`task-${task.id}`}
            className={cn(
              "font-medium cursor-pointer break-words",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </label>
        </div>
        <Badge variant="secondary" className="hidden sm:inline-flex">{task.category}</Badge>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(task)} aria-label={`Edit task ${task.title}`}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80" onClick={() => onDelete(task.id)} aria-label={`Delete task ${task.title}`}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
