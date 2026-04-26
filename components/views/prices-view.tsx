"use client";

import { useState, useMemo } from 'react';
import { Plus, TrendingUp, TrendingDown, Phone, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { User, FishPrice, BuyerContact, PriceHistory } from '@/lib/types';
import { addPrice, generateId } from '@/lib/storage';

interface PricesViewProps {
  user: User;
  prices: FishPrice[];
  buyers: BuyerContact[];
  priceHistory: PriceHistory[];
  onPricesUpdate: () => void;
}

const negotiationTips = [
  "Check multiple vendors before committing to get the best price.",
  "Early morning catches often fetch higher prices for freshness.",
  "Build relationships with regular buyers for consistent pricing.",
  "Consider bulk deals for larger catches to maximize profit.",
  "Stay updated on market trends to time your sales better.",
];

export function PricesView({ user, prices, buyers, priceHistory, onPricesUpdate }: PricesViewProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newFishName, setNewFishName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const isVendor = user.role === 'vendor';

  const pricesByFish = useMemo(() => {
    const grouped: Record<string, FishPrice[]> = {};
    prices.forEach((price) => {
      if (!grouped[price.fishName]) {
        grouped[price.fishName] = [];
      }
      grouped[price.fishName].push(price);
    });
    return grouped;
  }, [prices]);

  const avgPriceChange = useMemo(() => {
    if (priceHistory.length < 2) return 0;
    const latest = priceHistory[priceHistory.length - 1].averagePrice;
    const previous = priceHistory[priceHistory.length - 2].averagePrice;
    return ((latest - previous) / previous) * 100;
  }, [priceHistory]);

  const handleAddPrice = () => {
    if (!newFishName || !newPrice) return;

    const price: FishPrice = {
      id: generateId(),
      fishName: newFishName,
      pricePerKg: parseFloat(newPrice),
      vendorId: user.id,
      vendorName: user.name,
      updatedAt: new Date().toISOString(),
    };

    addPrice(price);
    onPricesUpdate();
    setNewFishName('');
    setNewPrice('');
    setShowAddDialog(false);
  };

  const randomTip = negotiationTips[Math.floor(Math.random() * negotiationTips.length)];

  return (
    <div className="p-4 space-y-6 pb-20">
      {/* Header with trend */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Price Board</h2>
          <p className="text-sm text-muted-foreground">Updated today</p>
        </div>
        <div className="flex items-center gap-2">
          {avgPriceChange !== 0 && (
            <Badge
              variant={avgPriceChange > 0 ? 'default' : 'secondary'}
              className={avgPriceChange > 0 ? 'bg-green-500' : 'bg-red-500'}
            >
              {avgPriceChange > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
              {Math.abs(avgPriceChange).toFixed(1)}%
            </Badge>
          )}
        </div>
      </div>

      {/* Weekly Chart Preview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Weekly Price Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-1 h-20">
            {priceHistory.map((day, i) => {
              const max = Math.max(...priceHistory.map((d) => d.averagePrice));
              const height = (day.averagePrice / max) * 100;
              const isToday = i === priceHistory.length - 1;
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <div
                    className={`w-full rounded-t transition-all ${isToday ? 'bg-primary' : 'bg-primary/30'}`}
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {new Date(day.date).toLocaleDateString('en', { weekday: 'narrow' })}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add Price Button for Vendors */}
      {isVendor && (
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Update Price
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add or Update Price</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="fishName">Fish Name</Label>
                <Input
                  id="fishName"
                  value={newFishName}
                  onChange={(e) => setNewFishName(e.target.value)}
                  placeholder="e.g., Tuna, Mackerel"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price per kg (₱)</Label>
                <Input
                  id="price"
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Enter price"
                />
              </div>
              <Button onClick={handleAddPrice} className="w-full">
                Save Price
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Current Prices */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground">Current Prices</h3>
        {Object.entries(pricesByFish).map(([fishName, fishPrices]) => {
          const avgPrice = Math.round(
            fishPrices.reduce((sum, p) => sum + p.pricePerKg, 0) / fishPrices.length
          );
          return (
            <Card key={fishName}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-foreground">{fishName}</h4>
                    <p className="text-sm text-muted-foreground">
                      {fishPrices.length} vendor{fishPrices.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-primary">₱{avgPrice}</p>
                    <p className="text-xs text-muted-foreground">per kg</p>
                  </div>
                </div>
                {fishPrices.length > 1 && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Range: ₱{Math.min(...fishPrices.map((p) => p.pricePerKg))} - ₱
                      {Math.max(...fishPrices.map((p) => p.pricePerKg))}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Buyer Contacts */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Buyer Contacts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {buyers.slice(0, 3).map((buyer) => (
            <div key={buyer.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <p className="font-medium text-foreground">{buyer.name}</p>
                <p className="text-sm text-muted-foreground">{buyer.location} • {buyer.specialization}</p>
              </div>
              <a href={`tel:${buyer.phone}`} className="p-2 rounded-full bg-primary/10 text-primary">
                <Phone className="w-4 h-4" />
              </a>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Negotiation Tips */}
      <Card className="bg-accent/10 border-accent/30">
        <CardContent className="p-4 flex gap-3">
          <Lightbulb className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground text-sm">Negotiation Tip</p>
            <p className="text-sm text-muted-foreground mt-1">{randomTip}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
