"use client";

import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface CommentFilterTabsProps {
  activeTab: 'terbaru' | 'terpopuler';
  onTabChange: (tab: 'terbaru' | 'terpopuler') => void;
}

export function CommentFilterTabs({ activeTab, onTabChange }: CommentFilterTabsProps) {
  return (
    <Tabs defaultValue="terbaru" value={activeTab} onValueChange={(value) => onTabChange(value as 'terbaru' | 'terpopuler')} className="w-full mb-6">
      <TabsList className="grid w-full grid-cols-2 h-auto p-0 bg-gray-100 rounded-md">
        <TabsTrigger
          value="terbaru"
          className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md"
        >
          Terbaru
        </TabsTrigger>
        <TabsTrigger
          value="terpopuler"
          className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md"
        >
          Terpopuler
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}