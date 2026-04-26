"use client";

import { useState, useEffect, useCallback } from 'react';
import { UserProvider, useUser } from '@/lib/user-context';
import { AppHeader } from '@/components/app-header';
import { BottomNav } from '@/components/bottom-nav';
import { Onboarding } from '@/components/onboarding';
import { HomeView } from '@/components/views/home-view';
import { PricesView } from '@/components/views/prices-view';
import { TrackerView } from '@/components/views/tracker-view';
import { ContactsView } from '@/components/views/contacts-view';
import { ProfileView } from '@/components/views/profile-view';
import { getPrices, getDepartures, getBuyers, getPriceHistory } from '@/lib/storage';
import type { FishPrice, DepartureLog, BuyerContact, PriceHistory, UserRole } from '@/lib/types';
import { Spinner } from '@/components/ui/spinner';

function AppContent() {
  const { user, isLoading, login, logout } = useUser();
  const [activeTab, setActiveTab] = useState('home');
  const [prices, setPrices] = useState<FishPrice[]>([]);
  const [departures, setDepartures] = useState<DepartureLog[]>([]);
  const [buyers, setBuyers] = useState<BuyerContact[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);

  const loadData = useCallback(() => {
    setPrices(getPrices());
    setDepartures(getDepartures());
    setBuyers(getBuyers());
    setPriceHistory(getPriceHistory());
  }, []);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, loadData]);

  const handleLogin = (name: string, role: UserRole, phone?: string) => {
    login(name, role, phone);
  };

  const handleLogout = () => {
    logout();
    setActiveTab('home');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Onboarding onComplete={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <AppHeader />
      <main className="max-w-lg mx-auto">
        {activeTab === 'home' && (
          <HomeView
            user={user}
            prices={prices}
            departures={departures}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'prices' && (
          <PricesView
            user={user}
            prices={prices}
            buyers={buyers}
            priceHistory={priceHistory}
            onPricesUpdate={loadData}
          />
        )}
        {activeTab === 'tracker' && (
          <TrackerView
            user={user}
            departures={departures}
            onDeparturesUpdate={loadData}
          />
        )}
        {activeTab === 'contacts' && (
          <ContactsView buyers={buyers} prices={prices} />
        )}
        {activeTab === 'profile' && (
          <ProfileView user={user} onLogout={handleLogout} />
        )}
      </main>
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userRole={user.role}
      />
    </div>
  );
}

export default function Page() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}
