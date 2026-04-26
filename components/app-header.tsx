"use client";

import { Waves, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AppHeaderProps {
  title?: string;
  showNotification?: boolean;
}

export function AppHeader({ title = 'SeaTrack', showNotification = true }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-primary text-primary-foreground safe-area-top">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <Waves className="h-6 w-6" />
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
        {showNotification && (
          <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary/80">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Notifications</span>
          </Button>
        )}
      </div>
    </header>
  );
}
