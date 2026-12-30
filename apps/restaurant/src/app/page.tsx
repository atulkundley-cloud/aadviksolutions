'use client';

import React from 'react';
import { RestaurantGuard } from '@/components/restaurant/RestaurantGuard';
import { RestaurantDashboardView } from '@/components/restaurant/RestaurantDashboardView';

export default function RestaurantHomePage() {
  return (
    <RestaurantGuard>
      <RestaurantDashboardView />
    </RestaurantGuard>
  );
}
