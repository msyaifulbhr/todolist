'use client';

import { TaskItem } from './task-item';
import type { Task, Focusing } from '@/types';
import { ListX } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragEnd: (result: DropResult) => void;
  focusing: Focusing;
  onToggleFocus: (id: string) => void;
}

export function TaskList({ tasks, onToggleComplete, onEdit, onDelete, onDragEnd, focusing, onToggleFocus }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <div className="text-center text-muted-foreground">
          <ListX className="h-12 w-12 mx-auto mb-4" />
          <h3 className="text-lg font-semibold">Tidak Ada Tugas</h3>
          <p>Coba tambahkan tugas baru atau sesuaikan filter Anda.</p>
        </div>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="tasks">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="space-y-3"
          >
            {tasks.map((task, index) => {
              const isFocused = focusing === task.id;
              const isDisabled = focusing !== null && !isFocused;

              return (
              <Draggable key={task.id} draggableId={task.id} index={index} isDragDisabled={focusing !== null}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <TaskItem
                      task={task}
                      onToggleComplete={onToggleComplete}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      isDragging={snapshot.isDragging}
                      isFocused={isFocused}
                      isDisabled={isDisabled}
                      onToggleFocus={onToggleFocus}
                      focusing={focusing}
                    />
                  </div>
                )}
              </Draggable>
            )})}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
