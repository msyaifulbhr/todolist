'use client';

import { useState, useMemo, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskList } from '@/components/task-list';
import { FilterControls } from '@/components/filter-controls';
import { TaskForm } from '@/components/task-form';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Task, Focusing } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { DropResult } from '@hello-pangea/dnd';

function FirebaseLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-8 w-8 text-primary"
    >
      <path d="M18.82 10.11L18.22 10.49L12 14.12L5.78 10.49L5.18 10.11L12 6.48L18.82 10.11M12 2L3.64 7.55L12 21.9L20.36 7.55L12 2Z" />
    </svg>
  );
}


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
    const reorderedTasks = Array.from(tasks);
    const [movedItem] = reorderedTasks.splice(source.index, 1);
    reorderedTasks.splice(destination.index, 0, movedItem);
    
    setTasks(reorderedTasks);
  };

  return (
    <>
    <div className="min-h-screen bg-background font-body text-foreground flex flex-col">
      <main className="container mx-auto p-4 sm:p-6 md:p-8 flex-grow">
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3 self-start">
            <div className="bg-primary/20 p-2 rounded-lg">
                <FirebaseLogo />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline text-foreground">Todo List</h1>
          </div>
          <div className="flex items-center gap-4 self-start md:self-center w-full md:w-auto">
            {isClient && (
              <>
                <PomodoroTimer />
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
      <footer className="w-full text-center p-4 text-muted-foreground text-sm">
        made with ❤️ by M Syaiful Bahri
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
