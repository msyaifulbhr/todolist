'use client';
import { TaskManager } from '@/components/task-manager';
import { useEffect, useState } from 'react';

export default function Home() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient ? <TaskManager /> : null;
}
