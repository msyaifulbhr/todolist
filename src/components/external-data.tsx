'use client';

import { useEffect, useState, useCallback } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from './ui/button';

interface TimeData {
  datetime: string;
  timezone: string;
}

export function ExternalData() {
  const [data, setData] = useState<TimeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchData = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetch('https://worldtimeapi.org/api/ip')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Gagal mengambil data waktu');
        }
        return res.json()
      })
      .then((timeData) => {
        setData(timeData);
        setRetryCount(0); // Reset on success
      })
      .catch((err) => {
        setError(err.message);
        // Automatically retry up to 3 times
        if (retryCount < 3) {
          setTimeout(() => setRetryCount(retryCount + 1), 2000 * (retryCount + 1));
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [retryCount]);

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryCount]); // Only re-run when retryCount changes

  if (isLoading && !data) {
    return (
      <div className="flex items-center space-x-4">
        <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-16" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
        <div className="flex items-center gap-2 text-sm text-destructive">
            <span>{error || 'Tidak dapat memuat data waktu.'}</span>
            {retryCount >= 3 && <Button variant="outline" size="sm" onClick={() => setRetryCount(0)}>Coba Lagi</Button>}
        </div>
    );
  }
  
  const formattedTime = new Date(data.datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
      <div className="flex items-center">
        <MapPin className="mr-2 h-4 w-4 text-accent" />
        <span>{data.timezone.replace(/_/g, ' ')}</span>
      </div>
      <div className="flex items-center">
        <Clock className="mr-2 h-4 w-4 text-accent" />
        <span>{formattedTime}</span>
      </div>
    </div>
  );
}
