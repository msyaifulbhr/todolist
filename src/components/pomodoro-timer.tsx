'use client';

import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RefreshCw, Coffee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import Confetti from 'react-confetti';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

const WORK_DURATION = 25 * 60; // 25 minutes
const BREAK_DURATION = 5 * 60; // 5 minutes

export function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(WORK_DURATION);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showBreakDialog, setShowBreakDialog] = useState(false);

  // Request notification permission on component mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
  }, []);

  const showNotification = (title: string, body: string) => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
    }, 5000); // Confetti disappears after 5 seconds
  }

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(WORK_DURATION);
    setShowBreakDialog(false);
  }, []);

  const startBreak = useCallback(() => {
    setIsActive(true);
    setIsBreak(true);
    setTimeLeft(BREAK_DURATION);
    showNotification('Waktunya Istirahat!', 'Nikmati waktu istirahat singkat Anda selama 5 menit.');
    setShowBreakDialog(false);
  }, []);
  
  const startWork = useCallback(() => {
    setIsActive(true);
    setIsBreak(false);
    setTimeLeft(WORK_DURATION);
    showNotification('Waktunya Fokus!', 'Sesi fokus selama 25 menit dimulai.');
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      setIsActive(false);
      if (isBreak) { // Break finished
        showNotification('Istirahat Selesai!', 'Waktunya kembali fokus. Anda dapat memulai sesi berikutnya.');
        resetTimer(); // Reset to work session after break
      } else { // Work finished
        triggerConfetti();
        showNotification('Sesi Fokus Selesai!', 'Kerja bagus! Sekarang waktunya istirahat.');
        setShowBreakDialog(true);
      }
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, timeLeft, isBreak, startBreak, startWork, resetTimer]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <>
      {showConfetti && <Confetti recycle={false} onConfettiComplete={() => setShowConfetti(false)} />}
      <Card className="w-full max-w-sm border-0 bg-transparent shadow-none">
        <CardContent className="p-0">
          <div className="flex items-center justify-center space-x-4">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  {isBreak ? <Coffee className="text-accent" /> : <Play className={cn("text-accent", isActive && "animate-pulse")} />}
                  <span>{isBreak ? 'Waktu Istirahat' : 'Waktu Fokus'}</span>
              </div>
              <div className="text-lg font-bold tabular-nums">
                  <span>{String(minutes).padStart(2, '0')}</span>:
                  <span>{String(seconds).padStart(2, '0')}</span>
              </div>
              <div className="flex items-center space-x-1">
                  <Button variant="ghost" size="icon" onClick={toggleTimer}>
                      {isActive ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={resetTimer}>
                      <RefreshCw className="h-5 w-5" />
                  </Button>
              </div>
          </div>
        </CardContent>
      </Card>
      <AlertDialog open={showBreakDialog} onOpenChange={setShowBreakDialog}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Sesi Fokus Selesai!</AlertDialogTitle>
                <AlertDialogDescription>
                    Kerja bagus! Apakah Anda ingin memulai waktu istirahat sekarang?
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setShowBreakDialog(false)}>Tutup</AlertDialogCancel>
                <AlertDialogAction onClick={startBreak}>Mulai Istirahat</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
