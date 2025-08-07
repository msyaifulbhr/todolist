'use client';

import { useState, useMemo, useEffect } from 'react';
import { Plus, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskList } from '@/components/task-list';
import { FilterControls } from '@/components/filter-controls';
import { ExternalData } from '@/components/external-data';
import { TaskForm } from '@/components/task-form';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Task, Focusing } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { DropResult } from '@hello-pangea/dnd';

export function TaskManager() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [focusing, setFocusing] = useLocalStorage<Focusing>('focusing', null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const { toast } = useToast();

  const handleToggleFocus = (taskId: string) => {
    setFocusing(prev => prev === taskId ? null : taskId);
  };
  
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
      toast({ title: 'Tugas Diperbarui', description: 'Tugas Anda telah berhasil diperbarui.' });
    } else {
      const newTask: Task = {
        id: window.crypto.randomUUID(),
        ...taskData,
        completed: false,
      };
      setTasks([newTask, ...tasks]);
      toast({ title: 'Tugas Ditambahkan', description: 'Tugas baru telah ditambahkan ke daftar Anda.' });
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
        if (focusing === deleteTaskId) {
            setFocusing(null);
        }
        toast({ title: 'Tugas Dihapus', description: 'Tugas telah dihapus.' });
        setDeleteTaskId(null);
    }
  }

  const handleToggleComplete = (taskId: string) => {
    const newTasks = tasks.map(t => 
        t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTasks(newTasks);

    const completedTask = newTasks.find(t => t.id === taskId);
    if (completedTask?.completed) {
        toast({ title: 'Kerja Bagus!', description: `Tugas "${completedTask.title}" telah selesai.` });
    }

    if (focusing === taskId) {
        setFocusing(null);
    }
  };
  
  const onDragEnd = (result: DropResult) => {
    const { destination, source } = result;
    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Find the correct array to reorder based on the current filter
    const sourceList = [...tasks];
    const [removed] = sourceList.splice(source.index, 1);
    sourceList.splice(destination.index, 0, removed);
    
    setTasks(sourceList);
  };

  return (
    <>
    <div className="min-h-screen bg-background font-body text-foreground">
      <main className="container mx-auto p-4 sm:p-6 md:p-8">
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3 self-start">
            <div className="bg-primary/20 p-2 rounded-lg">
                <ListTodo className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline text-foreground">Tasker Offline</h1>
          </div>
          <div className="flex items-center gap-4 self-start md:self-center w-full md:w-auto">
            {isClient && (
              <>
                <PomodoroTimer />
                <ExternalData />
              </>
            )}
          </div>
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
            Tambah Tugas
          </Button>
        </div>

        <TaskList
          tasks={filteredTasks}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEditTask}
          onDelete={(id) => setDeleteTaskId(id)}
          onDragEnd={onDragEnd}
          focusing={focusing}
          onToggleFocus={handleToggleFocus}
        />
        
      </main>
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
                <AlertDialogTitle>Apakah Anda benar-benar yakin?</AlertDialogTitle>
                <AlertDialogDescription>
                    Tindakan ini tidak dapat dibatalkan. Ini akan menghapus tugas Anda secara permanen.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteTaskId(null)}>Batal</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDeleteTask}>Hapus</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
