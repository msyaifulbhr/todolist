'use client';

import { GripVertical, Pencil, Trash2, CheckCircle, Circle, Play, StopCircle } from 'lucide-react';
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
  onToggleFocus: (id: string) => void;
  isDragging?: boolean;
  isFocused: boolean;
  isDisabled: boolean;
  focusing: string | null;
}

// Helper to generate a consistent color class from a category string
const getCategoryColorClass = (category: string) => {
    if (!category) return 'bg-muted text-muted-foreground';
    
    let hash = 0;
    for (let i = 0; i < category.length; i++) {
        hash = category.charCodeAt(i) + ((hash << 5) - hash);
    }
    hash = hash & hash;

    const colors = [
        'bg-sky-200 text-sky-800',
        'bg-amber-200 text-amber-800',
        'bg-emerald-200 text-emerald-800',
        'bg-violet-200 text-violet-800',
        'bg-rose-200 text-rose-800',
        'bg-lime-200 text-lime-800',
        'bg-fuchsia-200 text-fuchsia-800',
    ];

    return colors[Math.abs(hash) % colors.length];
}


export function TaskItem({ task, onToggleComplete, onEdit, onDelete, onToggleFocus, isDragging, isFocused, isDisabled, focusing }: TaskItemProps) {
  const handleEdit = () => {
    if (!isDisabled) onEdit(task);
  }

  const handleDelete = () => {
    if (!isDisabled) onDelete(task.id);
  }

  const handleToggle = () => {
    if (!isDisabled) onToggleComplete(task.id);
  }

  return (
    <Card className={cn(
      "w-full transition-all duration-300",
      isDragging ? "shadow-lg scale-105" : "shadow-sm",
      task.completed ? "bg-muted/50" : "bg-card",
      isFocused && !task.completed ? "ring-2 ring-primary shadow-lg" : "",
      isDisabled ? "opacity-50 bg-secondary/40" : "hover:shadow-md",
    )}>
      <CardContent className="p-4 flex items-center gap-4">
        <GripVertical className={cn("h-5 w-5 text-muted-foreground shrink-0", focusing !== null ? "cursor-not-allowed" : "cursor-grab")} />
        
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
        <Badge 
          className={cn(
            "hidden sm:inline-flex shrink-0 border-transparent",
            !task.completed ? getCategoryColorClass(task.category) : "bg-background text-muted-foreground"
          )}
        >
          {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
        </Badge>
        <div className="flex items-center gap-1 shrink-0">
          <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                   <Button variant="ghost" size="icon" onClick={() => onToggleFocus(task.id)} disabled={task.completed} aria-label={isFocused ? `Berhenti fokus pada tugas ${task.title}` : `Mulai fokus pada tugas ${task.title}`}>
                    {isFocused ? <StopCircle className="h-5 w-5 text-primary" /> : <Play className="h-5 w-5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isFocused ? 'Berhenti Fokus' : 'Mulai Fokus'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleToggle} disabled={isDisabled} aria-label={task.completed ? `Tandai tugas ${task.title} sebagai belum selesai` : `Tandai tugas ${task.title} sebagai selesai`}>
                    {task.completed ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{task.completed ? 'Tandai sebagai belum selesai' : 'Tandai sebagai selesai'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button variant="ghost" size="icon" onClick={handleEdit} disabled={isDisabled} aria-label={`Edit tugas ${task.title}`}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80" onClick={handleDelete} disabled={isDisabled} aria-label={`Delete task ${task.title}`}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
