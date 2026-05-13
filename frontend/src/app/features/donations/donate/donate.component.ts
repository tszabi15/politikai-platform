import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';
import { DonationService } from '../../../core/services/donation.service';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
    selector: 'app-donate',
    standalone: true,
    imports: [CommonModule, TranslateModule, FormsModule],
    template: `
    <div class="min-h-[80vh] flex items-center justify-center p-6 lg:p-12 relative overflow-hidden bg-surface-50 dark:bg-surface-950">
      
      <!-- Background Elements -->
      <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/10 dark:bg-blue-600/20 rounded-full blur-3xl mix-blend-multiply dark:mix-blend-screen opacity-50"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-premium-gold/10 dark:bg-premium-gold/20 rounded-full blur-3xl mix-blend-multiply dark:mix-blend-screen opacity-50"></div>

      <div class="relative z-10 glass dark:glass-dark max-w-lg w-full p-8 md:p-12 rounded-[2.5rem] shadow-2xl border-white/60 dark:border-slate-800/80 animate-in slide-in-from-bottom-8 duration-700">
        
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-premium-gold/20 text-premium-gold mb-6 shadow-lg shadow-premium-gold/10 border border-premium-gold/30">
            <i class="pi pi-heart-fill text-3xl"></i>
          </div>
          <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Támogasd a Platformot</h1>
          <p class="text-slate-500 dark:text-slate-400 font-medium">A te hozzájárulásod segít függetlennek és átláthatónak maradnunk. Minden támogatás számít!</p>
        </div>

        <div class="space-y-6">
          <!-- Preset Amounts -->
          <div class="grid grid-cols-3 gap-3">
            <button *ngFor="let amount of presetAmounts"
                    (click)="selectAmount(amount)"
                    class="py-4 rounded-2xl border-2 font-black transition-all duration-300"
                    [ngClass]="selectedAmount() === amount 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-md shadow-blue-500/20' 
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 bg-white/50 dark:bg-surface-800/50'">
              {{ amount | number }} Ft
            </button>
          </div>

          <!-- Custom Amount -->
          <div class="relative group">
             <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span class="text-slate-400 font-bold">Ft</span>
             </div>
             <input type="number" 
                    [(ngModel)]="customAmount" 
                    (input)="onCustomAmountChange()"
                    placeholder="Egyedi összeg"
                    class="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 transition-all outline-none text-slate-900 dark:text-white font-black text-lg">
          </div>

          <!-- Message -->
          <div>
            <textarea [(ngModel)]="message" 
                      rows="3" 
                      placeholder="Hagyj egy üzenetet (opcionális)"
                      class="w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 transition-all outline-none text-slate-900 dark:text-white resize-none"></textarea>
          </div>

          <!-- Submit Button -->
          <button (click)="onSubmit()" 
                  [disabled]="!isValidAmount() || loading() || !isLoggedIn()"
                  class="w-full group btn-primary py-4 rounded-2xl flex items-center justify-center gap-3 text-lg shadow-blue-500/25 transition-all outline-none overflow-hidden relative border border-transparent disabled:opacity-50 disabled:cursor-not-allowed">
            <div class="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-700 ease-out -skew-x-12 -ml-8"></div>
            
            <span *ngIf="!loading() && isLoggedIn()">Támogatom Bankkártyával</span>
            <span *ngIf="!isLoggedIn()">Jelentkezz be a támogatáshoz</span>
            <i *ngIf="loading()" class="pi pi-spin pi-spinner text-xl"></i>
            <i *ngIf="!loading() && isLoggedIn()" class="pi pi-credit-card text-xl group-hover:scale-110 transition-transform"></i>
          </button>

          <p class="text-center text-xs text-slate-400 font-medium">Biztonságos fizetés a <span class="text-slate-600 dark:text-slate-300 font-bold">Stripe</span> rendszerén keresztül.</p>
        </div>
      </div>
    </div>
  `
})
export class DonateComponent {
    donationService = inject(DonationService);
    authService = inject(AuthService);

    presetAmounts = [1000, 5000, 10000];
    selectedAmount = signal<number | null>(5000);
    customAmount: number | null = null;
    message = '';
    loading = signal(false);

    isLoggedIn = this.authService.isLoggedIn;

    selectAmount(amount: number) {
        this.selectedAmount.set(amount);
        this.customAmount = null;
    }

    onCustomAmountChange() {
        if (this.customAmount && this.customAmount > 0) {
            this.selectedAmount.set(null);
        } else if (!this.selectedAmount()) {
            this.selectedAmount.set(1000);
        }
    }

    isValidAmount(): boolean {
        const val = this.selectedAmount() || this.customAmount;
        return val !== null && val >= 500;
    }

    onSubmit() {
        const amount = this.selectedAmount() || this.customAmount;
        if (!amount || amount < 500 || !this.isLoggedIn()) return;

        this.loading.set(true);
        this.donationService.createCheckoutSession({
            amount: amount,
            currency: 'HUF',
            message: this.message
        }).subscribe({
            next: (res) => {
                window.location.href = res.url;
            },
            error: (err) => {
                this.loading.set(false);
                console.error('Stripe error', err);
                alert('Hiba történt a fizetés inicializálásakor.');
            }
        });
    }
}
