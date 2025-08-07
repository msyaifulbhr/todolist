'use client';

import { useState, useMemo, useEffect } from 'react';
import { Plus, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskList } from '@/components/task-list';
import { FilterControls } from '@/components/filter-controls';
import { ExternalData } from '@/components/external-data';
import { TaskForm } from '@/components/task-form';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Task } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';


export default function Home() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        if (filterStatus === 'completed') return task.completed;
        if (filterStatus === 'active') return !task.completed;
        return true;
      })
      .filter(task => {
        if (filterCategory === 'all') return true;
        return task.category.toLowerCase() === filterCategory.toLowerCase();
      })
      .filter(task => {
        return task.title.toLowerCase().includes(searchTerm.toLowerCase());
      });
  }, [tasks, filterStatus, filterCategory, searchTerm]);

  const categories = useMemo(() => ['all', ...Array.from(new Set(tasks.map(t => t.category).filter(Boolean)))], [tasks]);

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'completed'>) => {
    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...taskData } : t));
      toast({ title: 'Task Updated', description: 'Your task has been successfully updated.' });
    } else {
      const newTask: Task = {
        id: window.crypto.randomUUID(),
        ...taskData,
        completed: false,
      };
      setTasks([newTask, ...tasks]);
      toast({ title: 'Task Added', description: 'A new task has been added to your list.' });
    }
    setEditingTask(null);
    setIsFormOpen(false);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const confirmDeleteTask = () => {
    if(deleteTaskId) {
        setTasks(tasks.filter(t => t.id !== deleteTaskId));
        toast({ title: 'Task Deleted', description: 'The task has been removed.' });
        setDeleteTaskId(null);
    }
  }

  const handleToggleComplete = (taskId: string) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };
  
  const handleReorder = (draggedId: string, targetId: string) => {
    const newTasks = [...tasks];
    const draggedIndex = newTasks.findIndex(t => t.id === draggedId);
    const targetIndex = newTasks.findIndex(t => t.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const [removed] = newTasks.splice(draggedIndex, 1);
    newTasks.splice(targetIndex, 0, removed);
    setTasks(newTasks);
  };

  if (!isClient) {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="flex items-center gap-3">
                 <ListTodo className="h-10 w-10 text-primary animate-pulse" />
                 <h1 className="text-4xl font-bold font-headline text-muted-foreground animate-pulse">Loading Tasks...</h1>
            </div>
        </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-background font-body text-foreground">
      <main className="container mx-auto p-4 sm:p-6 md:p-8">
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3 self-start">
            <div className="bg-primary/20 p-2 rounded-lg">
                <ListTodo className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline text-foreground">Offline Tasker</h1>
          </div>
          <ExternalData />
        </header>

        <div className="mb-6 flex flex-col md:flex-row justify-between items-center gap-4 p-4 bg-card rounded-lg shadow-sm border">
          <FilterControls
            status={filterStatus}
            onStatusChange={setFilterStatus}
            category={filterCategory}
            onCategoryChange={setFilterCategory}
            categories={categories}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
          <Button onClick={() => { setEditingTask(null); setIsFormOpen(true); }} className="w-full md:w-auto shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>

        <TaskList
          tasks={filteredTasks}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEditTask}
          onDelete={(id) => setDeleteTaskId(id)}
          onReorder={handleReorder}
        />
        
      </main>
      <footer className="text-center py-6 text-sm text-muted-foreground">
        <p>Drag and drop to reorder tasks.</p>
      </footer>
    </div>

    <TaskForm
      isOpen={isFormOpen}
      onOpenChange={setIsFormOpen}
      onSave={handleSaveTask}
      task={editingTask}
    />
    
    <AlertDialog open={!!deleteTaskId} onOpenChange={(open) => !open && setDeleteTaskId(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your task.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteTaskId(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDeleteTask}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
