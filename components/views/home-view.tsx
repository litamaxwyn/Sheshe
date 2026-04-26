"use client";

import { useMemo } from 'react';
import { Ship, DollarSign, Users, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { User, FishPrice, DepartureLog } from '@/lib/types';

interface HomeViewProps {
  user: User;
  prices: FishPrice[];
  departures: DepartureLog[];
  onNavigate: (tab: string) => void;
}

export function HomeView({ user, prices, departures, onNavigate }: HomeViewProps) {
  const atSeaCount = useMemo(
    () => departures.filter((d) => d.status === 'at_sea').length,
    [departures]
  );

  const avgPrice = useMemo(() => {
    if (prices.length === 0) return 0;
    return Math.round(prices.reduce((sum, p) => sum + p.pricePerKg, 0) / prices.length);
  }, [prices]);

  const delayedCount = useMemo(
    () => departures.filter((d) => d.status === 'delayed').length,
    [departures]
  );

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const roleLabel = {
    fisherman: 'Fisherman',
    vendor: 'Vendor',
    rescuer: 'Rescuer',
    buyer: 'Buyer',
  }[user.role];

  return (
    <div className="p-4 space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-primary to-accent rounded-2xl p-6 text-primary-foreground">
        <p className="text-primary-foreground/80 text-sm">{greeting()}</p>
        <h2 className="text-2xl font-bold mt-1">{user.name}</h2>
        <Badge variant="secondary" className="mt-2 bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30">
          {roleLabel}
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('tracker')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Ship className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{atSeaCount}</p>
                <p className="text-xs text-muted-foreground">At Sea</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate('prices')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">₱{avgPrice}</p>
                <p className="text-xs text-muted-foreground">Avg Price/kg</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      {delayedCount > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">{delayedCount} Delayed Return{delayedCount > 1 ? 's' : ''}</p>
              <p className="text-sm text-muted-foreground">Check tracker for details</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {departures
            .filter((d) => d.status === 'at_sea')
            .slice(0, 3)
            .map((dep) => (
              <div key={dep.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="font-medium text-foreground">{dep.fishermanName}</p>
                  <p className="text-sm text-muted-foreground">{dep.boatName}</p>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  At Sea
                </Badge>
              </div>
            ))}
          {departures.filter((d) => d.status === 'at_sea').length === 0 && (
            <p className="text-center text-muted-foreground py-4">No fishermen currently at sea</p>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions based on role */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {user.role === 'fisherman' && (
              <>
                <QuickAction icon={Ship} label="Log Trip" onClick={() => onNavigate('tracker')} />
                <QuickAction icon={DollarSign} label="View Prices" onClick={() => onNavigate('prices')} />
              </>
            )}
            {user.role === 'vendor' && (
              <>
                <QuickAction icon={DollarSign} label="Update Prices" onClick={() => onNavigate('prices')} />
                <QuickAction icon={Users} label="View Buyers" onClick={() => onNavigate('contacts')} />
              </>
            )}
            {user.role === 'rescuer' && (
              <>
                <QuickAction icon={Ship} label="Monitor Sea" onClick={() => onNavigate('tracker')} />
                <QuickAction icon={Users} label="Contacts" onClick={() => onNavigate('contacts')} />
              </>
            )}
            {user.role === 'buyer' && (
              <>
                <QuickAction icon={TrendingUp} label="Price Trends" onClick={() => onNavigate('prices')} />
                <QuickAction icon={Users} label="Vendors" onClick={() => onNavigate('contacts')} />
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Ship;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 rounded-xl bg-muted hover:bg-muted/80 transition-colors"
    >
      <Icon className="w-6 h-6 text-primary" />
      <span className="text-sm font-medium text-foreground">{label}</span>
    </button>
  );
}
