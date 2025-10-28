"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, LogOut } from 'lucide-react';

import { DaftarDucDialogContent } from '@/components/auth/DaftarDucDialogContent';
import { useAuth } from '@/hooks/use-auth';
import { ThemeToggle } from '@/components/theme-toggle';
import { Moon, Sun } from "lucide-react";

interface AuthAndThemeActionsProps {
  isMobile: boolean;
}

export function AuthAndThemeActions({ isMobile }: AuthAndThemeActionsProps) {
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = React.useState(false);
  const { user, profile, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    // No need to redirect here, useAuth hook already handles it.
  };

  return (
    <>
      {/* Conditional rendering for DAFTAR DUC */}
      {!user ? (
        <Dialog open={isRegisterDialogOpen} onOpenChange={setIsRegisterDialogOpen}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button
                    variant={isMobile ? "ghost" : "ghost"}
                    className={isMobile ? "flex items-center space-x-1 text-gray-700 hover:bg-gray-100 w-full justify-start" : "text-white hover:bg-red-800 px-3 py-2 rounded-full border border-white mr-2"}
                  >
                    {isMobile && <Users className="h-6 w-6 mr-2" />}
                    <span className={isMobile ? "text-sm" : "font-bold text-sm"}>DAFTAR DUC</span>
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              {!isMobile && (
                <TooltipContent>
                  <p>Daftar DUC</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
          <DialogContent className="sm:max-w-[480px] max-h-[95vh] overflow-y-auto p-0">
            <DialogHeader className="sr-only">
              <DialogTitle>Daftar DUC</DialogTitle>
              <DialogDescription>Formulir pendaftaran untuk akun DUC.</DialogDescription>
            </DialogHeader>
            <DaftarDucDialogContent onClose={() => setIsRegisterDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      ) : null}

      <ThemeToggle
        variant={isMobile ? "ghost" : "ghost"}
        size={isMobile ? undefined : "icon"}
        className={isMobile ? "flex items-center space-x-1 text-gray-700 hover:bg-gray-100 w-full justify-start" : "rounded-full text-white hover:bg-red-800"}
      >
        {/* This is the *single child* content for the button inside ThemeToggle */}
        <span className="flex items-center">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          {isMobile && <span className="ml-2 text-sm">Tema</span>}
          {!isMobile && <span className="sr-only">Toggle theme</span>}
        </span>
      </ThemeToggle>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {loading ? (
              <Button
                variant={isMobile ? "ghost" : "ghost"}
                size={isMobile ? undefined : "icon"}
                className={isMobile ? "flex items-center space-x-1 text-gray-700 hover:bg-gray-100 w-full justify-start animate-pulse" : "rounded-full text-white hover:bg-red-800 animate-pulse"}
              >
                <Users className={isMobile ? "h-6 w-6 mr-2" : "h-8 w-8"} />
                {isMobile && <span className="text-sm">Memuat...</span>}
              </Button>
            ) : user ? (
              <Link href="/profile" passHref>
                <Button
                  variant={isMobile ? "ghost" : "ghost"}
                  className={isMobile ? "flex items-center space-x-2 text-gray-700 hover:bg-gray-100 w-full justify-start" : "flex items-center space-x-2 rounded-full text-white hover:bg-red-800 pr-3"}
                >
                  <Avatar className={isMobile ? "h-8 w-8" : "h-8 w-8"}>
                    <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.first_name || "User"} />
                    <AvatarFallback className={isMobile ? "bg-gray-200 text-gray-700" : "bg-red-800 text-white"}>{profile?.first_name ? profile.first_name[0] : 'U'}</AvatarFallback>
                  </Avatar>
                  <span className={isMobile ? "text-sm font-semibold" : "text-sm font-semibold"}>{profile?.first_name || 'Profil'}</span>
                </Button>
              </Link>
            ) : (
              <Link href="/login" passHref>
                <Button
                  variant={isMobile ? "ghost" : "ghost"}
                  size={isMobile ? undefined : "icon"}
                  className={isMobile ? "flex items-center space-x-1 text-gray-700 hover:bg-gray-100 w-full justify-start" : "rounded-full text-white hover:bg-red-800"}
                >
                  <Users className={isMobile ? "h-6 w-6 mr-2" : "h-8 w-8"} />
                  {isMobile && <span className="text-sm">Akun</span>}
                </Button>
              </Link>
            )}
          </TooltipTrigger>
          {!isMobile && (
            <TooltipContent>
              <p>{loading ? 'Memuat...' : user ? 'Profil' : 'Login'}</p>
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>

      {/* Conditional rendering for Logout button */}
      {user ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={isMobile ? "ghost" : "ghost"}
                size={isMobile ? undefined : "icon"}
                className={isMobile ? "flex items-center space-x-1 text-gray-700 hover:bg-gray-100 w-full justify-start" : "rounded-full text-white hover:bg-red-800 ml-2"}
                onClick={handleLogout}
              >
                <LogOut className={isMobile ? "h-6 w-6 mr-2" : "h-8 w-8"} />
                {isMobile && <span className="text-sm">Logout</span>}
              </Button>
            </TooltipTrigger>
            {!isMobile && (
              <TooltipContent>
                <p>Logout</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      ) : null}
    </>
  );
}