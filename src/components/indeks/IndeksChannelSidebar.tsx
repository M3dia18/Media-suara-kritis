import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { indeksCategories } from '@/lib/indeks-data';

interface IndeksChannelSidebarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export function IndeksChannelSidebar({ activeFilter, onFilterChange }: IndeksChannelSidebarProps) {
  return (
    <div className="w-full bg-gray-50 rounded-lg shadow-sm p-4"> {/* Added background, rounded corners, shadow, and padding */}
      <h3 className="text-xl font-bold text-gray-900 mb-4">INDEKS KANAL</h3>
      <Tabs defaultValue="terkini" value={activeFilter} onValueChange={onFilterChange} className="w-full mb-6">
        <TabsList className="grid w-full grid-cols-2 h-auto p-0 bg-gray-100 rounded-md">
          <TabsTrigger
            value="terkini"
            className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md"
          >
            Terkini
          </TabsTrigger>
          <TabsTrigger
            value="terpopuler"
            className="data-[state=active]:bg-blue-700 data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-700 font-semibold py-2 rounded-md"
          >
            Terpopuler
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <ScrollArea className="h-[calc(100vh-400px)]"> {/* Adjust height as needed */}
        <ul className="space-y-3">
          {indeksCategories.map((item) => (
            <li key={item.slug}>
              <button
                onClick={() => onFilterChange(item.slug)}
                className={cn(
                  "block text-lg font-medium text-gray-700 hover:text-blue-700 transition-colors text-left w-full",
                  activeFilter === item.slug && "text-blue-700"
                )}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
        <ScrollBar />
      </ScrollArea>
    </div>
  );
}