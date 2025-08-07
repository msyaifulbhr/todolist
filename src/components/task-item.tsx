'use client';

import { GripVertical, Pencil, Trash2, CheckCircle, Circle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  isDragging?: boolean;
}

export function TaskItem({ task, onToggleComplete, onEdit, onDelete, isDragging }: TaskItemProps) {
  return (
    <Card className={cn(
      "w-full transition-all duration-200",
      isDragging ? "shadow-lg scale-105" : "shadow-sm hover:shadow-md",
      task.completed ? "bg-secondary/60" : "bg-card"
    )}>
      <CardContent className="p-4 flex items-center gap-4">
        <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab shrink-0" />
        
        <div className="flex-grow overflow-hidden">
          <p
            id={`task-title-${task.id}`}
            className={cn(
              "font-medium break-words",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.title}
          </p>
        </div>
        <Badge variant={task.completed ? 'outline' : 'secondary'} className="hidden sm:inline-flex shrink-0">{task.category}</Badge>
        <div className="flex items-center gap-1 shrink-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => onToggleComplete(task.id)} aria-label={task.completed ? `Tandai tugas ${task.title} sebagai belum selesai` : `Tandai tugas ${task.title} sebagai selesai`}>
                    {task.completed ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{task.completed ? 'Tandai sebagai belum selesai' : 'Tandai sebagai selesai'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button variant="ghost" size="icon" onClick={() => onEdit(task)} aria-label={`Edit tugas ${task.title}`}>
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
