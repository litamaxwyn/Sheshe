"use client";

import { useState } from 'react';
import { Waves, Anchor, Ship, ShoppingBag, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

interface OnboardingProps {
  onComplete: (name: string, role: UserRole, phone?: string) => void;
}

const roles: { id: UserRole; label: string; description: string; icon: typeof Anchor }[] = [
  {
    id: 'fisherman',
    label: 'Fisherman',
    description: 'Log trips, update crew, track location',
    icon: Anchor,
  },
  {
    id: 'vendor',
    label: 'Vendor',
    description: 'Update fish prices at landing site',
    icon: Ship,
  },
  {
    id: 'rescuer',
    label: 'Rescuer',
    description: 'Monitor fishermen at sea',
    icon: LifeBuoy,
  },
  {
    id: 'buyer',
    label: 'Buyer',
    description: 'View prices and market trends',
    icon: ShoppingBag,
  },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<'welcome' | 'role' | 'details'>('welcome');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('details');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && selectedRole) {
      onComplete(name, selectedRole, phone || undefined);
    }
  };

  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6 text-primary-foreground">
        <div className="flex flex-col items-center gap-6 max-w-sm text-center">
          <div className="w-24 h-24 bg-primary-foreground/10 rounded-full flex items-center justify-center">
            <Waves className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">SeaTrack</h1>
            <p className="text-primary-foreground/80">
              Connect your fishing community. Track, trade, and stay safe together.
            </p>
          </div>
          <Button
            onClick={() => setStep('role')}
            size="lg"
            className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90"
          >
            Get Started
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'role') {
    return (
      <div className="min-h-screen bg-background flex flex-col p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground">Choose Your Role</h2>
          <p className="text-muted-foreground mt-1">Select how you&apos;ll use SeaTrack</p>
        </div>
        <div className="flex flex-col gap-3">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card
                key={role.id}
                className={cn(
                  "cursor-pointer transition-all border-2",
                  selectedRole === role.id
                    ? "border-primary bg-primary/5"
                    : "border-transparent hover:border-primary/30"
                )}
                onClick={() => handleRoleSelect(role.id)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{role.label}</h3>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">Your Details</h2>
        <p className="text-muted-foreground mt-1">
          Tell us about yourself as a {selectedRole}
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 flex-1">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            required
            className="h-12"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number (Optional)</Label>
          <Input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+63 XXX XXX XXXX"
            className="h-12"
          />
        </div>
        <div className="mt-auto space-y-3">
          <Button type="submit" size="lg" className="w-full" disabled={!name}>
            Continue
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => setStep('role')}
          >
            Back
          </Button>
        </div>
      </form>
    </div>
  );
}
