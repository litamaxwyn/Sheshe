"use client";

import { useState, useMemo } from 'react';
import { Plus, Ship, Users, Clock, MapPin, Check, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { User, DepartureLog } from '@/lib/types';
import { addDeparture, updateDeparture, generateId } from '@/lib/storage';

interface TrackerViewProps {
  user: User;
  departures: DepartureLog[];
  onDeparturesUpdate: () => void;
}

export function TrackerView({ user, departures, onDeparturesUpdate }: TrackerViewProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [boatName, setBoatName] = useState('');
  const [crewMembers, setCrewMembers] = useState('');
  const [expectedHours, setExpectedHours] = useState('8');
  const [location, setLocation] = useState('');

  const isFisherman = user.role === 'fisherman';
  const isRescuer = user.role === 'rescuer';

  const atSea = useMemo(() => departures.filter((d) => d.status === 'at_sea'), [departures]);
  const returned = useMemo(() => departures.filter((d) => d.status === 'returned'), [departures]);
  const delayed = useMemo(() => departures.filter((d) => d.status === 'delayed'), [departures]);

  const handleAddDeparture = () => {
    if (!boatName) return;

    const departure: DepartureLog = {
      id: generateId(),
      fishermanId: user.id,
      fishermanName: user.name,
      boatName,
      crewMembers: crewMembers.split(',').map((c) => c.trim()).filter(Boolean),
      departureTime: new Date().toISOString(),
      expectedReturnTime: new Date(Date.now() + parseInt(expectedHours) * 60 * 60 * 1000).toISOString(),
      location: location || undefined,
      status: 'at_sea',
    };

    addDeparture(departure);
    onDeparturesUpdate();
    setBoatName('');
    setCrewMembers('');
    setExpectedHours('8');
    setLocation('');
    setShowAddDialog(false);
  };

  const handleMarkReturned = (id: string) => {
    updateDeparture(id, { status: 'returned' });
    onDeparturesUpdate();
  };

  const handleMarkDelayed = (id: string) => {
    updateDeparture(id, { status: 'delayed' });
    onDeparturesUpdate();
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en', { month: 'short', day: 'numeric' });
  };

  const getTimeUntilReturn = (expectedReturn: string) => {
    const diff = new Date(expectedReturn).getTime() - Date.now();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (diff < 0) return 'Overdue';
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Sea Tracker</h2>
          <p className="text-sm text-muted-foreground">
            {atSea.length} currently at sea
          </p>
        </div>
        {isFisherman && (
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1">
                <Plus className="w-4 h-4" />
                Log Trip
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Log New Trip</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="boatName">Boat Name</Label>
                  <Input
                    id="boatName"
                    value={boatName}
                    onChange={(e) => setBoatName(e.target.value)}
                    placeholder="Enter boat name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crew">Crew Members</Label>
                  <Input
                    id="crew"
                    value={crewMembers}
                    onChange={(e) => setCrewMembers(e.target.value)}
                    placeholder="Names separated by commas"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hours">Expected Duration (hours)</Label>
                  <Input
                    id="hours"
                    type="number"
                    value={expectedHours}
                    onChange={(e) => setExpectedHours(e.target.value)}
                    placeholder="8"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Fishing Location (optional)</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Northern grounds"
                  />
                </div>
                <Button onClick={handleAddDeparture} className="w-full">
                  Start Trip
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-3 text-center">
            <Ship className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold text-foreground">{atSea.length}</p>
            <p className="text-xs text-muted-foreground">At Sea</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Check className="w-5 h-5 mx-auto text-green-500 mb-1" />
            <p className="text-2xl font-bold text-foreground">{returned.length}</p>
            <p className="text-xs text-muted-foreground">Returned</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <AlertTriangle className="w-5 h-5 mx-auto text-destructive mb-1" />
            <p className="text-2xl font-bold text-foreground">{delayed.length}</p>
            <p className="text-xs text-muted-foreground">Delayed</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="at_sea" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="at_sea" className="flex-1">At Sea</TabsTrigger>
          <TabsTrigger value="returned" className="flex-1">Returned</TabsTrigger>
          {delayed.length > 0 && (
            <TabsTrigger value="delayed" className="flex-1">Delayed</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="at_sea" className="mt-4 space-y-3">
          {atSea.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Ship className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground">No fishermen currently at sea</p>
              </CardContent>
            </Card>
          ) : (
            atSea.map((dep) => (
              <DepartureCard
                key={dep.id}
                departure={dep}
                formatTime={formatTime}
                getTimeUntilReturn={getTimeUntilReturn}
                showActions={isFisherman && dep.fishermanId === user.id}
                isRescuer={isRescuer}
                onMarkReturned={handleMarkReturned}
                onMarkDelayed={handleMarkDelayed}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="returned" className="mt-4 space-y-3">
          {returned.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">No recent returns</p>
              </CardContent>
            </Card>
          ) : (
            returned.map((dep) => (
              <Card key={dep.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{dep.fishermanName}</p>
                      <p className="text-sm text-muted-foreground">{dep.boatName}</p>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      Returned
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Departed: {formatDate(dep.departureTime)} at {formatTime(dep.departureTime)}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="delayed" className="mt-4 space-y-3">
          {delayed.map((dep) => (
            <DepartureCard
              key={dep.id}
              departure={dep}
              formatTime={formatTime}
              getTimeUntilReturn={getTimeUntilReturn}
              showActions={isFisherman && dep.fishermanId === user.id}
              isRescuer={isRescuer}
              onMarkReturned={handleMarkReturned}
              onMarkDelayed={handleMarkDelayed}
              isDelayed
            />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DepartureCard({
  departure,
  formatTime,
  getTimeUntilReturn,
  showActions,
  isRescuer,
  onMarkReturned,
  onMarkDelayed,
  isDelayed,
}: {
  departure: DepartureLog;
  formatTime: (date: string) => string;
  getTimeUntilReturn: (date: string) => string;
  showActions: boolean;
  isRescuer: boolean;
  onMarkReturned: (id: string) => void;
  onMarkDelayed: (id: string) => void;
  isDelayed?: boolean;
}) {
  const timeStatus = getTimeUntilReturn(departure.expectedReturnTime);
  const isOverdue = timeStatus === 'Overdue';

  return (
    <Card className={isDelayed || isOverdue ? 'border-destructive/50' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-semibold text-foreground">{departure.fishermanName}</p>
            <p className="text-sm text-muted-foreground">{departure.boatName}</p>
          </div>
          <Badge
            variant={isOverdue || isDelayed ? 'destructive' : 'default'}
            className={!isOverdue && !isDelayed ? 'bg-primary' : ''}
          >
            {isDelayed ? 'Delayed' : isOverdue ? 'Overdue' : timeStatus}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Left: {formatTime(departure.departureTime)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{departure.crewMembers.length + 1} on board</span>
          </div>
          {departure.location && (
            <div className="flex items-center gap-2 text-muted-foreground col-span-2">
              <MapPin className="w-4 h-4" />
              <span>{departure.location}</span>
            </div>
          )}
        </div>

        {departure.crewMembers.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground mb-1">Crew:</p>
            <div className="flex flex-wrap gap-1">
              {departure.crewMembers.map((crew, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {crew}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {(showActions || isRescuer) && (
          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => onMarkReturned(departure.id)}
            >
              <Check className="w-4 h-4 mr-1" />
              Returned
            </Button>
            {!isDelayed && (
              <Button
                size="sm"
                variant="outline"
                className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                onClick={() => onMarkDelayed(departure.id)}
              >
                <AlertTriangle className="w-4 h-4 mr-1" />
                Delayed
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
