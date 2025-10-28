"use client";

import * as React from "react";
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameDay } from "date-fns";
import { id as localeId } from 'date-fns/locale';
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateRangePicker({ className, date, setDate }: DateRangePickerProps) {
  const handleQuickSelect = (value: string) => {
    const today = new Date();
    let newDateRange: DateRange | undefined;

    switch (value) {
      case "all-time":
        newDateRange = undefined; // No filter
        break;
      case "last-7-days":
        newDateRange = { from: subDays(today, 6), to: today };
        break;
      case "last-30-days":
        newDateRange = { from: subDays(today, 29), to: today };
        break;
      case "this-month":
        newDateRange = { from: startOfMonth(today), to: today };
        break;
      case "last-month":
        const lastMonthStart = startOfMonth(subMonths(today, 1));
        const lastMonthEnd = endOfMonth(subMonths(today, 1));
        newDateRange = { from: lastMonthStart, to: lastMonthEnd };
        break;
      default:
        newDateRange = undefined;
    }
    setDate(newDateRange);
  };

  const getQuickSelectValue = () => {
    if (!date?.from && !date?.to) return "all-time";
    const today = new Date();
    if (date?.from && date?.to && isSameDay(date.from, subDays(today, 6)) && isSameDay(date.to, today)) return "last-7-days";
    if (date?.from && date?.to && isSameDay(date.from, subDays(today, 29)) && isSameDay(date.to, today)) return "last-30-days";
    if (date?.from && date?.to && isSameDay(date.from, startOfMonth(today)) && isSameDay(date.to, today)) return "this-month";
    if (date?.from && date?.to && isSameDay(date.from, startOfMonth(subMonths(today, 1))) && isSameDay(date.to, endOfMonth(subMonths(today, 1)))) return "last-month";
    return "custom";
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y", { locale: localeId })} -{" "}
                  {format(date.to, "LLL dd, y", { locale: localeId })}
                </>
              ) : (
                format(date.from, "LLL dd, y", { locale: localeId })
              )
            ) : (
              <span>Pilih Rentang Tanggal</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex flex-col sm:flex-row">
            <div className="p-4 border-b sm:border-b-0 sm:border-r">
              <Select onValueChange={handleQuickSelect} value={getQuickSelectValue()}>
                <SelectTrigger className="w-[180px] mb-4">
                  <SelectValue placeholder="Pilih Cepat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-time">Sepanjang Waktu</SelectItem>
                  <SelectItem value="last-7-days">7 Hari Terakhir</SelectItem>
                  <SelectItem value="last-30-days">30 Hari Terakhir</SelectItem>
                  <SelectItem value="this-month">Bulan Ini</SelectItem>
                  <SelectItem value="last-month">Bulan Lalu</SelectItem>
                  <SelectItem value="custom">Rentang Kustom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={setDate}
              numberOfMonths={2}
              locale={localeId}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}