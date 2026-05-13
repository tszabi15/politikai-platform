import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/auth/auth.service';
import { ConstituencyService, Constituency } from '../../simulations/constituency.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'app-account-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  template: `
    <div class="min-h-[80vh] flex flex-col items-center justify-center p-6 bg-surface-50 dark:bg-surface-950 gap-8">
      <!-- Profile Settings Card -->
      <div class="glass dark:glass-dark max-w-2xl w-full p-8 md:p-12 rounded-[2.5rem] shadow-2xl border-white/60 dark:border-slate-800/80 animate-in fade-in slide-in-from-bottom duration-500">
        <div class="flex items-center gap-4 mb-8">
          <div class="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <i class="pi pi-user text-2xl"></i>
          </div>
          <div>
            <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{{ 'settings.profile_section' | translate }}</h1>
            <p class="text-slate-500 dark:text-slate-400 font-medium">{{ 'settings.subtitle' | translate }}</p>
          </div>
        </div>

        <form [formGroup]="settingsForm" (ngSubmit)="onSubmit()" class="space-y-8">
          <!-- Main Profile Section -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">{{ 'settings.last_name' | translate }}</label>
              <input type="text" formControlName="last_name"
                     class="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none text-slate-900 dark:text-white font-bold shadow-sm">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">{{ 'settings.first_name' | translate }}</label>
              <input type="text" formControlName="first_name"
                     class="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none text-slate-900 dark:text-white font-bold shadow-sm">
            </div>
          </div>

          <!-- Email Section -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">{{ 'auth.login.username' | translate }}</label>
              <input type="text" formControlName="username" readonly
                     class="w-full px-5 py-4 rounded-2xl bg-slate-100/50 dark:bg-slate-800/50 border-none text-slate-400 cursor-not-allowed shadow-inner transition-all">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">{{ 'auth.register.email' | translate }}</label>
              <input type="email" formControlName="email"
                     class="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none text-slate-900 dark:text-white font-bold shadow-sm">
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">{{ 'settings.language_label' | translate }}</label>
              <div class="relative group">
                <select formControlName="language_pref"
                        class="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 transition-all outline-none text-slate-900 dark:text-white font-bold shadow-sm appearance-none cursor-pointer">
                  <option value="hu">Hungarian (Magyar)</option>
                  <option value="en">English</option>
                </select>
                <div class="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <i class="pi pi-chevron-down"></i>
                </div>
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1 uppercase tracking-widest">Választási lakóhely (OEVK)</label>
              <div class="relative group">
                <select formControlName="constituency_id"
                        class="w-full px-5 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 transition-all outline-none text-slate-900 dark:text-white font-bold shadow-sm appearance-none cursor-pointer">
                  <option [ngValue]="null">Nincs beállítva</option>
                  <option *ngFor="let c of constituencies()" [value]="c.id">{{ c.name_hu }} ({{ c.county }})</option>
                </select>
                <div class="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <i class="pi pi-map-marker"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- Email Notifications Section -->
          <div class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6">
             <div class="flex items-center gap-3 mb-2">
                <div class="w-8 h-8 rounded-lg bg-hungary-green/20 text-hungary-green flex items-center justify-center">
                   <i class="pi pi-bell text-sm"></i>
                </div>
                <h3 class="font-black text-slate-900 dark:text-white">{{ 'settings.email.title' | translate }}</h3>
             </div>

             <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div class="flex items-center justify-between p-4 bg-white/30 dark:bg-slate-900/30 rounded-2xl border border-white/20 dark:border-slate-800/50 hover:border-blue-500/30 transition-colors">
                 <span class="text-sm font-bold text-slate-700 dark:text-slate-300">{{ 'settings.email.newsletter' | translate }}</span>
                 <label class="relative inline-flex items-center cursor-pointer">
                   <input type="checkbox" formControlName="email_newsletter" class="sr-only peer">
                   <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-hungary-green"></div>
                 </label>
               </div>

               <div class="flex items-center justify-between p-4 bg-white/30 dark:bg-slate-900/30 rounded-2xl border border-white/20 dark:border-slate-800/50 hover:border-blue-500/30 transition-colors">
                 <span class="text-sm font-bold text-slate-700 dark:text-slate-300">{{ 'settings.email.promise_updates' | translate }}</span>
                 <label class="relative inline-flex items-center cursor-pointer">
                   <input type="checkbox" formControlName="email_promise_updates" class="sr-only peer">
                   <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-hungary-green"></div>
                 </label>
               </div>

               <div *ngIf="isModeratorOrAdmin()" class="flex items-center justify-between p-4 bg-white/30 dark:bg-slate-900/30 rounded-2xl border border-white/20 dark:border-slate-800/50 hover:border-blue-500/30 transition-colors">
                 <span class="text-sm font-bold text-slate-700 dark:text-slate-300">{{ 'settings.email.moderation_alerts' | translate }}</span>
                 <label class="relative inline-flex items-center cursor-pointer">
                   <input type="checkbox" formControlName="email_moderation_alerts" class="sr-only peer">
                   <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-hungary-green"></div>
                 </label>
               </div>
             </div>
          </div>

          <div class="pt-6 flex items-center justify-end">
            <button type="submit" [disabled]="settingsForm.invalid || loadingProfile()"
                    class="btn-primary py-4 px-12 shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed min-w-[180px] text-sm">
              <span *ngIf="!loadingProfile()">{{ 'settings.save' | translate }}</span>
              <div *ngIf="loadingProfile()" class="flex items-center gap-2">
                <i class="pi pi-spin pi-spinner"></i>
                <span>{{ 'common.processing' | translate }}</span>
              </div>
            </button>
          </div>
        </form>
      </div>

      <!-- Password Change Card -->
      <div class="glass dark:glass-dark max-w-2xl w-full p-8 md:p-12 rounded-[2.5rem] shadow-2xl border-white/60 dark:border-slate-800/80 animate-in fade-in slide-in-from-bottom duration-700">
        <div class="flex items-center gap-4 mb-8">
          <div class="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
            <i class="pi pi-lock text-2xl"></i>
          </div>
          <div>
            <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{{ 'settings.password_section' | translate }}</h1>
          </div>
        </div>

        <form [formGroup]="passwordForm" (ngSubmit)="onPasswordSubmit()" class="space-y-6">
          <div class="space-y-2">
            <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">{{ 'settings.old_password' | translate }}</label>
            <input type="password" formControlName="old_password"
                   class="w-full px-5 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 transition-all outline-none text-slate-900 dark:text-white font-medium shadow-sm">
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">{{ 'settings.new_password' | translate }}</label>
              <input type="password" formControlName="new_password"
                     class="w-full px-5 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 transition-all outline-none text-slate-900 dark:text-white font-medium shadow-sm">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">{{ 'settings.confirm_password' | translate }}</label>
              <input type="password" formControlName="confirm_password"
                     class="w-full px-5 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-transparent focus:border-blue-500/50 transition-all outline-none text-slate-900 dark:text-white font-medium shadow-sm">
            </div>
          </div>

          <div *ngIf="passwordForm.errors?.['mismatch'] && passwordForm.get('confirm_password')?.touched" 
               class="text-red-500 text-xs font-bold px-2">
            {{ 'settings.password_mismatch' | translate }}
          </div>

          <div class="pt-4 flex items-center justify-end">
            <button type="submit" [disabled]="passwordForm.invalid || loadingPassword()"
                    class="btn-primary py-3 px-10 bg-amber-500 hover:bg-amber-600 shadow-amber-500/25 disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px]">
              <span *ngIf="!loadingPassword()">{{ 'settings.change_password_button' | translate }}</span>
              <i *ngIf="loadingPassword()" class="pi pi-spin pi-spinner"></i>
            </button>
          </div>
        </form>
      </div>

      <!-- Danger Zone -->
      <div class="max-w-2xl w-full px-8 py-4 flex items-center justify-between opacity-60 hover:opacity-100 transition-opacity">
        <p class="text-xs font-medium text-slate-500">{{ 'settings.delete_confirm' | translate }}</p>
        <button type="button" (click)="onDeleteAccount()"
                class="text-xs font-black uppercase tracking-widest text-red-500 hover:text-red-600 transition-colors bg-red-500/10 px-6 py-2 rounded-full">
          {{ 'settings.delete_account' | translate }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .btn-primary {
      @apply bg-blue-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg;
    }
  `]
})
export class AccountSettingsComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private constService = inject(ConstituencyService);
  private http = inject(HttpClient);
  private translate = inject(TranslateService);
  private router = inject(Router);

  loadingProfile = signal(false);
  loadingPassword = signal(false);
  constituencies = signal<Constituency[]>([]);

  settingsForm = this.fb.group({
    username: [{ value: '', disabled: true }],
    email: ['', [Validators.required, Validators.email]],
    first_name: [''],
    last_name: [''],
    language_pref: ['hu', Validators.required],
    constituency_id: [null as string | null],
    email_newsletter: [true],
    email_promise_updates: [true],
    email_moderation_alerts: [true]
  });

  passwordForm = this.fb.group({
    old_password: ['', [Validators.required, Validators.minLength(8)]],
    new_password: ['', [Validators.required, Validators.minLength(8)]],
    confirm_password: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  constructor() {
    this.constService.getConstituencies().subscribe(data => {
      this.constituencies.set(data.filter(c => c.type === 'PARLIAMENTARY'));
    });

    const user: any = this.authService.currentUser();
    if (user) {
      this.settingsForm.patchValue({
        username: user.username,
        email: user.email,
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        language_pref: user.language_pref,
        constituency_id: user.constituency_id,
        email_newsletter: user.email_newsletter !== undefined ? user.email_newsletter : true,
        email_promise_updates: user.email_promise_updates !== undefined ? user.email_promise_updates : true,
        email_moderation_alerts: user.email_moderation_alerts !== undefined ? user.email_moderation_alerts : true
      });
    }
  }

  isModeratorOrAdmin() {
    const user = this.authService.currentUser();
    return user?.role === 'MODERATOR' || user?.role === 'ADMIN';
  }

  passwordMatchValidator(g: any) {
    return g.get('new_password').value === g.get('confirm_password').value
      ? null : { mismatch: true };
  }

  onSubmit() {
    if (this.settingsForm.valid) {
      this.loadingProfile.set(true);
      const { username, ...updateData } = this.settingsForm.getRawValue();

      this.http.patch(`${environment.apiUrl}/v1/users/me`, updateData)
        .subscribe({
          next: (updatedUser: any) => {
            this.authService.currentUser.set(updatedUser);
            this.translate.use(updatedUser.language_pref);
            this.loadingProfile.set(false);
            alert(this.translate.instant('settings.save_success'));
          },
          error: (err) => {
            this.loadingProfile.set(false);
            alert(err.error?.detail || 'Error saving settings');
          }
        });
    }
  }

  onPasswordSubmit() {
    if (this.passwordForm.valid) {
      this.loadingPassword.set(true);
      const { old_password, new_password } = this.passwordForm.value;

      this.http.patch(`${environment.apiUrl}/v1/users/me/password`, { old_password, new_password })
        .subscribe({
          next: () => {
            this.loadingPassword.set(false);
            this.passwordForm.reset();
            alert(this.translate.instant('settings.password_success'));
          },
          error: (err) => {
            this.loadingPassword.set(false);
            alert(err.error?.detail || 'Error changing password');
          }
        });
    }
  }

  onDeleteAccount() {
    if (confirm(this.translate.instant('settings.delete_confirm'))) {
      this.http.delete(`${environment.apiUrl}/v1/users/me`).subscribe({
        next: () => {
          this.authService.logout();
          this.router.navigate(['/']);
        },
        error: (err) => {
          alert(err.error?.detail || 'Error deleting account');
        }
      });
    }
  }
}
