'use client';

import { useEffect, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface TimeData {
  datetime: string;
  timezone: string;
}

export function ExternalData() {
  const [data, setData] = useState<TimeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('https://worldtimeapi.org/api/ip')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch time data');
        }
        return res.json()
      })
      .then((timeData) => {
        setData(timeData);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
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
    return <div className="text-sm text-destructive">{error || 'Could not load time data.'}</div>;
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
