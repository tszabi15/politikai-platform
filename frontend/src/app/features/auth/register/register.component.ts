import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, RouterLink],
  template: `
    <div class="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 bg-slate-50 dark:bg-surface-950 transition-colors duration-500 overflow-hidden">
      <!-- Mesh Gradient Background Orbs -->
      <div class="absolute top-0 -right-20 w-96 h-96 bg-hungary-red/10 rounded-full blur-[100px] animate-pulse"></div>
      <div class="absolute bottom-0 -left-20 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] animate-pulse" style="animation-delay: 2s"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>

      <div class="relative w-full max-w-lg z-10 transition-all duration-700">
        <!-- Version Tag / Branding Info -->
        <div class="absolute -top-12 left-0 right-0 flex justify-between items-center px-2 opacity-50">
          <span class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Member Portal v2.0</span>
          <div class="flex gap-1">
            <div class="w-1.5 h-1.5 rounded-full bg-hungary-green"></div>
            <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
          </div>
        </div>

        <!-- Logo / Branding Area -->
        <div class="text-center mb-10 animate-fade-in">
          <div class="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] glass dark:glass-dark mb-6 shadow-2xl shadow-green-500/10 -rotate-3 border-white/40">
            <i class="pi pi-user-plus text-hungary-green text-4xl"></i>
          </div>
          <h1 class="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tighter mb-3 leading-none uppercase tracking-tighter">
            {{ 'auth.register.branding.tagline' | translate }}
          </h1>
          <p class="text-slate-500 dark:text-slate-400 font-medium text-sm lg:text-base tracking-tight max-w-sm mx-auto" [innerHTML]="'auth.register.branding.headline' | translate">
          </p>
        </div>

        <div class="glass dark:glass-dark p-10 md:p-14 rounded-[3rem] shadow-2xl border-white/60 dark:border-slate-800/80 relative overflow-hidden group">
          <!-- Premium Backdrop Glow -->
          <div class="absolute -top-20 -left-20 w-40 h-40 bg-hungary-green/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-6 relative">
            <div class="space-y-2 focus-within:z-10">
              <label for="username" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400 ml-2">
                {{ 'auth.login.username' | translate }}
              </label>
              <div class="group relative">
                <div class="absolute -inset-1 bg-gradient-to-r from-hungary-green to-blue-600 rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                <div class="relative flex items-center">
                  <i class="pi pi-user absolute left-5 text-slate-400 group-focus-within:text-hungary-green transition-colors"></i>
                  <input id="username" type="text" formControlName="username" 
                         class="w-full pl-12 pr-6 py-4 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-hungary-green dark:focus:border-hungary-green rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium text-lg placeholder:text-slate-300 dark:placeholder:text-slate-700"
                         [placeholder]="'auth.login.username' | translate">
                </div>
              </div>
            </div>

            <!-- Full Name Section -->
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <label for="last_name" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400 ml-2">
                  {{ 'settings.last_name' | translate }}
                </label>
                <div class="group relative">
                  <div class="absolute -inset-1 bg-gradient-to-r from-hungary-green to-blue-600 rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                  <input id="last_name" type="text" formControlName="last_name" 
                         class="relative w-full px-6 py-4 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-hungary-green rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium"
                         [placeholder]="'settings.last_name' | translate">
                </div>
              </div>
              <div class="space-y-2">
                <label for="first_name" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400 ml-2">
                  {{ 'settings.first_name' | translate }}
                </label>
                <div class="group relative">
                  <div class="absolute -inset-1 bg-gradient-to-r from-hungary-green to-blue-600 rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                  <input id="first_name" type="text" formControlName="first_name" 
                         class="relative w-full px-6 py-4 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-hungary-green rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium"
                         [placeholder]="'settings.first_name' | translate">
                </div>
              </div>
            </div>

            <div class="space-y-2 focus-within:z-10">
              <label for="email" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400 ml-2">
                {{ 'auth.register.email' | translate }}
              </label>
              <div class="group relative">
                <div class="absolute -inset-1 bg-gradient-to-r from-hungary-green to-blue-600 rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                <div class="relative flex items-center">
                  <i class="pi pi-envelope absolute left-5 text-slate-400 group-focus-within:text-hungary-green transition-colors"></i>
                  <input id="email" type="email" formControlName="email" 
                         class="w-full pl-12 pr-6 py-4 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-hungary-green dark:focus:border-hungary-green rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium text-lg placeholder:text-slate-300 dark:placeholder:text-slate-700"
                         [placeholder]="'auth.register.email' | translate">
                </div>
              </div>
            </div>
            
            <div class="space-y-2 focus-within:z-10">
              <label for="password" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400 ml-2">
                {{ 'auth.login.password' | translate }}
              </label>
              <div class="group relative">
                <div class="absolute -inset-1 bg-gradient-to-r from-hungary-green to-blue-600 rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                <div class="relative flex items-center">
                  <i class="pi pi-lock absolute left-5 text-slate-400 group-focus-within:text-hungary-green transition-colors"></i>
                  <input id="password" type="password" formControlName="password" 
                         class="w-full pl-12 pr-6 py-4 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-hungary-green dark:focus:border-hungary-green rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium text-lg placeholder:text-slate-300 dark:placeholder:text-slate-700"
                         placeholder="••••••••">
                </div>
              </div>
              <div class="mt-4 ml-2 flex gap-2 items-center">
                <div class="h-2 flex-1 rounded-full bg-slate-200 dark:bg-surface-950/80 overflow-hidden backdrop-blur-xs">
                  <div class="h-full transition-all duration-700 shadow-[0_0_8px_rgba(34,197,94,0.4)]" 
                       [style.width]="(registerForm.get('password')?.value?.length || 0) * 10 + '%'"
                       [class.bg-hungary-red]="(registerForm.get('password')?.value?.length || 0) < 6"
                       [class.bg-yellow-500]="(registerForm.get('password')?.value?.length || 0) >= 6 && (registerForm.get('password')?.value?.length || 0) < 10"
                       [class.bg-hungary-green]="(registerForm.get('password')?.value?.length || 0) >= 10">
                  </div>
                </div>
                <span class="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">{{ 'auth.register.security' | translate }}</span>
              </div>
            </div>

            <div *ngIf="errorMsg" class="p-5 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm font-bold flex items-center gap-3 animate-shake">
              <i class="pi pi-exclamation-circle text-lg"></i>
              {{ errorMsg }}
            </div>
            
            <button type="submit" [disabled]="registerForm.invalid" 
                    class="btn-primary w-full py-5 text-base font-black tracking-widest shadow-2xl shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed group rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]">
              <span class="relative z-10">{{ 'auth.register.submit' | translate }}</span>
              <i class="pi pi-check-circle ml-3 text-sm transition-transform group-hover:scale-125 relative z-10"></i>
              <div class="absolute inset-0 bg-gradient-to-r from-hungary-green to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </button>
          </form>
        </div>

        <div class="text-center mt-12 animate-fade-in" style="animation-delay: 0.2s">
          <p class="text-base text-slate-500 dark:text-slate-400 font-medium">
            {{ 'auth.register.has_account' | translate }}
            <a routerLink="/login" class="text-blue-600 dark:text-blue-400 font-black hover:underline underline-offset-4 ml-1">
              {{ 'auth.register.login_here' | translate }}
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  registerForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    first_name: [''],
    last_name: ['']
  });

  errorMsg = '';

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value as any).subscribe({
        next: () => this.router.navigate(['/login']),
        error: (err: any) => this.errorMsg = err.error?.detail || 'Registration failed'
      });
    }
  }
}
