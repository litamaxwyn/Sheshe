"use client";

import { Phone, MapPin, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { BuyerContact, FishPrice } from '@/lib/types';

interface ContactsViewProps {
  buyers: BuyerContact[];
  prices: FishPrice[];
}

export function ContactsView({ buyers, prices }: ContactsViewProps) {
  const vendorContacts = Array.from(
    new Map(prices.map((p) => [p.vendorId, { id: p.vendorId, name: p.vendorName }])).values()
  );

  return (
    <div className="p-4 space-y-6 pb-20">
      <div>
        <h2 className="text-xl font-bold text-foreground">Contacts</h2>
        <p className="text-sm text-muted-foreground">Buyers and vendors directory</p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Buyers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {buyers.map((buyer) => (
            <div key={buyer.id} className="flex items-start justify-between py-3 border-b border-border last:border-0">
              <div className="space-y-1">
                <p className="font-medium text-foreground">{buyer.name}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-3 h-3" />
                  <span>{buyer.location}</span>
                </div>
                {buyer.specialization && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Tag className="w-3 h-3" />
                    <span>{buyer.specialization}</span>
                  </div>
                )}
              </div>
              <Button asChild size="sm" variant="outline" className="shrink-0">
                <a href={`tel:${buyer.phone}`}>
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </a>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Vendors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {vendorContacts.map((vendor) => (
            <div key={vendor.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <p className="font-medium text-foreground">{vendor.name}</p>
              <span className="text-sm text-muted-foreground">
                {prices.filter((p) => p.vendorId === vendor.id).length} items
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
