"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { RegisterFormDialogContent } from '@/components/auth/RegisterFormDialogContent';
import { MpcLoginDialogContent } from '@/components/auth/MpcLoginDialogContent'; // Import MpcLoginDialogContent

interface DaftarDucDialogContentProps {
  onClose?: () => void;
}

export function DaftarDucDialogContent({ onClose }: DaftarDucDialogContentProps) {
  return (
    <div className="text-center p-6">
      <div className="flex justify-center mb-4">
        <div className="relative w-30 h-30"> {/* Wrapper div for Image */}
          <Image
            src="/mpc-dialog-illustration.svg"
            alt="MPC Illustration"
            fill
            className="object-contain"
            sizes="120px"
          />
        </div>
      </div>
      
      <p className="text-md text-gray-800 mb-2">
        Satu Akun <span className="font-bold text-blue-700">DUC</span> untuk layanan aktifitas di Website Portal
      </p>
      <div className="flex items-center justify-center mb-4">
        <div className="relative w-[150px] h-[30px]"> {/* Wrapper div for Image */}
          <Image
            src="/suarakritisnews-logo-red.png"
            alt="SuaraKritisNews Logo"
            fill
            className="object-contain"
            sizes="150px"
          />
        </div>
      </div>
      <Link href="#" className="text-blue-700 hover:underline text-sm mb-6 block">
        Pelajari lebih lanjut.
      </Link>

      <div className="mb-6">
        {/* Dialog untuk BUAT AKUN MPC */}
        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 rounded-md mb-4">
              BUAT AKUN MPC
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px] p-0">
            <DialogHeader className="sr-only">
              <DialogTitle>Formulir Pendaftaran MPC</DialogTitle>
              <DialogDescription>
                Isi formulir di bawah ini untuk membuat akun MPC baru Anda.
              </DialogDescription>
            </DialogHeader>
            <RegisterFormDialogContent onClose={onClose} />
          </DialogContent>
        </Dialog>

        {/* Dialog untuk LOGIN */}
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full border-yellow-500 text-yellow-500 hover:bg-yellow-50 text-yellow-600 font-semibold py-2 rounded-md">
              LOGIN
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px] max-h-[95vh] overflow-y-auto p-0">
            <DialogHeader className="sr-only">
              <DialogTitle>Login MPC</DialogTitle>
              <DialogDescription>
                Masuk dengan akun DUC Anda.
              </DialogDescription>
            </DialogHeader>
            <MpcLoginDialogContent onClose={onClose} /> {/* Pass onClose prop to close parent dialog */}
          </DialogContent>
        </Dialog>
      </div>

      <p className="text-sm text-gray-600">
        Untuk bantuan daftar dan masuk,
      </p>
      <p className="text-sm text-blue-700 hover:underline cursor-pointer">
        email ke info.mediasuara@gmail.com
      </p>
    </div>
  );
}