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
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, RouterLink],
  template: `
    <div class="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 bg-slate-50 dark:bg-surface-950 transition-colors duration-500 overflow-hidden">
      <!-- Mesh Gradient Background Orbs -->
      <div class="absolute top-0 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse"></div>
      <div class="absolute bottom-0 -right-20 w-96 h-96 bg-hungary-green/10 rounded-full blur-[100px] animate-pulse" style="animation-delay: 2s"></div>
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>

      <div class="relative w-full max-w-lg z-10">
        <!-- Version Tag / Branding Info -->
        <div class="absolute -top-12 left-0 right-0 flex justify-between items-center px-2 opacity-50">
          <span class="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Secure Access v2.0</span>
          <div class="flex gap-1">
            <div class="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
            <div class="w-1.5 h-1.5 rounded-full bg-hungary-green"></div>
            <div class="w-1.5 h-1.5 rounded-full bg-hungary-red"></div>
          </div>
        </div>

        <!-- Logo / Branding Area -->
        <div class="text-center mb-10 animate-fade-in">
          <div class="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] glass dark:glass-dark mb-6 shadow-2xl shadow-blue-500/20 rotate-3 border-white/40">
            <i class="pi pi-shield text-blue-600 dark:text-blue-400 text-4xl"></i>
          </div>
          <h1 class="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tighter mb-3 leading-none">
            Politikai <span class="text-blue-600 dark:text-blue-500">Platform</span>
          </h1>
          <p class="text-slate-500 dark:text-slate-400 font-medium text-sm lg:text-base tracking-tight max-w-sm mx-auto" [innerHTML]="'auth.login.branding.headline' | translate">
          </p>
        </div>

        <div class="glass dark:glass-dark p-10 md:p-14 rounded-[3rem] shadow-2xl border-white/60 dark:border-slate-800/80 relative overflow-hidden group">
          <!-- Premium Backdrop Glow -->
          <div class="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
          
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-8 relative">
            <div class="space-y-2 focus-within:z-10">
              <label for="username" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400 ml-2">
                {{ 'auth.login.username' | translate }}
              </label>
              <div class="group relative">
                <div class="absolute -inset-1 bg-gradient-to-r from-blue-600 to-hungary-green rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                <div class="relative flex items-center">
                  <i class="pi pi-user absolute left-5 text-slate-400 group-focus-within:text-blue-500 transition-colors"></i>
                  <input id="username" type="text" formControlName="username" 
                         class="w-full pl-12 pr-6 py-4.5 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-blue-500 dark:focus:border-blue-500 rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium text-lg placeholder:text-slate-300 dark:placeholder:text-slate-700"
                         [placeholder]="'auth.login.username' | translate">
                </div>
              </div>
            </div>
            
            <div class="space-y-2 focus-within:z-10">
              <div class="flex items-center justify-between px-2">
                <label for="password" class="text-[11px] font-black uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
                  {{ 'auth.login.password' | translate }}
                </label>
                <a href="#" class="text-[10px] font-black text-blue-600 dark:text-blue-400 hover:text-blue-700 uppercase tracking-tighter">{{ 'auth.login.forgot_password' | translate }}</a>
              </div>
              <div class="group relative">
                <div class="absolute -inset-1 bg-gradient-to-r from-blue-600 to-hungary-green rounded-3xl blur opacity-0 group-focus-within:opacity-15 transition duration-500"></div>
                <div class="relative flex items-center">
                  <i class="pi pi-lock absolute left-5 text-slate-400 group-focus-within:text-blue-500 transition-colors"></i>
                  <input id="password" type="password" formControlName="password" 
                         class="w-full pl-12 pr-6 py-4.5 bg-white/70 dark:bg-surface-950/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-800 focus:border-blue-500 dark:focus:border-blue-500 rounded-2xl outline-none transition-all text-slate-900 dark:text-white font-medium text-lg placeholder:text-slate-300 dark:placeholder:text-slate-700"
                         placeholder="••••••••">
                </div>
              </div>
            </div>

            <div *ngIf="errorMsg" class="p-5 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm font-bold flex items-center gap-3 animate-shake">
              <i class="pi pi-exclamation-circle text-lg"></i>
              {{ errorMsg }}
            </div>
            
            <button type="submit" [disabled]="loginForm.invalid" 
                    class="btn-primary w-full py-5 text-base font-black tracking-widest shadow-2xl shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed group rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]">
              <span class="relative z-10">{{ 'auth.login.submit' | translate }}</span>
              <i class="pi pi-arrow-right ml-3 text-sm transition-transform group-hover:translate-x-2 relative z-10"></i>
              <div class="absolute inset-0 bg-gradient-to-r from-blue-700 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </button>
          </form>

          <!-- Divider -->
          <div class="relative my-12 text-center">
            <div class="absolute inset-0 flex items-center px-10"><div class="w-full border-t border-slate-200/60 dark:border-slate-800/60"></div></div>
            <span class="relative px-6 text-[11px] font-black text-slate-400 dark:text-slate-600 bg-white/10 dark:bg-transparent backdrop-blur-2xl uppercase tracking-[0.4em]">{{ 'auth.login.or_social' | translate }}</span>
          </div>

          <!-- Social Logins (Premium Design) -->
          <div class="grid grid-cols-2 gap-6">
            <button class="flex items-center justify-center gap-3 py-4 bg-white/70 dark:bg-surface-950/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/80 rounded-2xl hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all active:scale-95 group opacity-80 hover:opacity-100">
              <i class="pi pi-google text-slate-600 dark:text-slate-400 group-hover:text-amber-500 transition-colors"></i>
              <span class="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-tighter">Google</span>
            </button>
            <button class="flex items-center justify-center gap-3 py-4 bg-white/70 dark:bg-surface-950/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/80 rounded-2xl hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all active:scale-95 group opacity-80 hover:opacity-100">
              <i class="pi pi-facebook text-slate-600 dark:text-slate-400 group-hover:text-blue-600 transition-colors"></i>
              <span class="text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-tighter">Facebook</span>
            </button>
          </div>
        </div>

        <div class="text-center mt-12 animate-fade-in" style="animation-delay: 0.2s">
          <p class="text-base text-slate-500 dark:text-slate-400 font-medium">
            {{ 'auth.login.no_account' | translate }}
            <a routerLink="/register" class="text-blue-600 dark:text-blue-400 font-black hover:underline underline-offset-4 ml-1">
              {{ 'auth.login.register_now' | translate }}
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  errorMsg = '';

  onSubmit() {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value as any).subscribe({
        next: () => this.router.navigate(['/']),
        error: (err: any) => this.errorMsg = err.error?.detail || 'Login failed'
      });
    }
  }
}
