import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModerationService, ModeratorVote } from '../../../core/services/moderation.service';
import { AuthService } from '../../../core/auth/auth.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-moderator-vote-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Expanded State -->
    <div *ngIf="activeVote() && !isMinimized()" 
         class="fixed bottom-6 right-6 z-50 animate-bounce-in">
      <div class="w-80 card-premium p-6 border-t-4 border-red-600 shadow-2xl relative overflow-hidden group bg-white dark:bg-surface-900">
        <!-- Minimize Button -->
        <button (click)="toggleMinimize()" 
                class="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-surface-950 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all hover:bg-slate-200"
                title="Elrejtés">
          <i class="pi pi-minus text-[10px]"></i>
        </button>

        <div class="flex items-center gap-3 mb-4">
          <div class="w-2.5 h-2.5 rounded-full" 
               [ngClass]="isLive() ? 'bg-red-600 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.5)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'">
          </div>
          <h3 class="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isLive() ? 'Közösségi Szavazás' : 'Közelgő Szavazás' }}
          </h3>
        </div>

        <p class="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed font-medium">
          <ng-container *ngIf="isLive()">
            Döntsön Ön is! Folyamatban van egy moderátor eltávolítási szavazása. Segítsen tisztán tartani a közösséget!
          </ng-container>
          <ng-container *ngIf="!isLive()">
            Egy moderátor eltávolítási szavazása hamarosan elindul. Készüljön fel a véleménynyilvánításra!
          </ng-container>
        </p>

        <div class="grid grid-cols-2 gap-3" *ngIf="isLive() && !isExpired()">
          <button (click)="castVote(true)" 
                  class="py-3.5 bg-rose-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-rose-500/20 hover:scale-[1.03] active:scale-95 transition-all">
            ELTÁVOLÍTÁS
          </button>
          <button (click)="castVote(false)" 
                  class="py-3.5 bg-emerald-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-[1.03] active:scale-95 transition-all">
            MARADJON
          </button>
        </div>

        <!-- Waiting / Finished States -->
        <div *ngIf="!isLive() || isExpired()">
           <div class="py-4 bg-slate-50 dark:bg-surface-950 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-2">
             <i class="pi text-xl" [ngClass]="!isLive() ? 'pi-clock text-amber-500' : 'pi-lock text-slate-400'"></i>
             <span class="text-[10px] font-black uppercase tracking-widest" [ngClass]="!isLive() ? 'text-amber-600' : 'text-slate-400'">
               {{ !isLive() ? 'Várakozás a kezdésre...' : 'A szavazás lezárult' }}
             </span>
           </div>
        </div>

        <div class="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
           <div class="flex justify-between items-center text-[10px] font-black text-slate-400">
             <span class="uppercase tracking-tighter" *ngIf="isLive() && !isExpired()">Részvétel: {{ (activeVote()?.votes_for || 0) + (activeVote()?.votes_against || 0) || 0 }} fő</span>
             <span class="uppercase tracking-tighter text-amber-600 font-bold" *ngIf="!isLive()">Indul: {{ activeVote()?.starts_at | date:'HH:mm:ss' }}</span>
             <span class="uppercase tracking-tighter text-rose-600 font-bold" *ngIf="isExpired()">Lejárt: {{ activeVote()?.expires_at | date:'HH:mm:ss' }}</span>
             
             <span *ngIf="isLive() && !isExpired()" class="text-red-600 uppercase tracking-[0.2em] animate-pulse flex items-center gap-1">
               <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
               ÉLŐ
             </span>
           </div>
        </div>
      </div>
    </div>

    <!-- Minimized State (Floating Bubble) -->
    <button *ngIf="activeVote() && isMinimized()"
            (click)="toggleMinimize()"
            class="fixed bottom-6 right-6 z-50 w-14 h-14 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all group animate-bounce-in"
            [ngClass]="isLive() && !isExpired() ? 'bg-red-600' : 'bg-slate-700'">
       <div class="absolute -top-1 -right-1 w-4 h-4 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-lg">
          <div class="w-2 h-2 rounded-full" [ngClass]="isLive() ? 'bg-red-600 animate-pulse' : 'bg-amber-500'"></div>
       </div>
       <i class="pi text-xl transition-transform group-hover:rotate-12" [ngClass]="isLive() ? 'pi-shield' : 'pi-clock'"></i>
       
       <!-- Tooltip -->
       <span class="absolute right-16 px-3 py-1.5 bg-slate-900 border border-slate-800 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap pointer-events-none translate-x-2 group-hover:translate-x-0 shadow-2xl">
         {{ isLive() ? 'Aktív Szavazás' : 'Ütemezett Szavazás' }}
       </span>
    </button>
  `,
  styles: [`
    @keyframes bounce-in {
      0% { transform: scale(0.3); opacity: 0; }
      50% { transform: scale(1.05); }
      70% { transform: scale(0.9); }
      100% { transform: scale(1); opacity: 1; }
    }
    .animate-bounce-in {
      animation: bounce-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
  `]
})
export class ModeratorVoteWidgetComponent implements OnInit {
  private modService = inject(ModerationService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  activeVote = signal<ModeratorVote | null>(null);
  isMinimized = signal<boolean>(false);
  now = signal<Date>(new Date());

  ngOnInit() {
    this.loadActiveVotes();
    // Update 'now' every second to handle transitions
    setInterval(() => this.now.set(new Date()), 1000);
    // Refresh votes every 30 seconds
    setInterval(() => this.loadActiveVotes(), 30000);
  }

  loadActiveVotes() {
    this.modService.getRemovalVotes().subscribe({
      next: (votes) => {
        if (votes && votes.length > 0) {
          this.activeVote.set(votes[0]);
          const wasMinimized = localStorage.getItem('vote_widget_minimized') === 'true';
          this.isMinimized.set(wasMinimized);
        } else {
          this.activeVote.set(null);
        }
      },
      error: () => this.activeVote.set(null)
    });
  }

  isLive(): boolean {
    const vote = this.activeVote();
    if (!vote) return false;
    if (!vote.starts_at) return true;
    return new Date(vote.starts_at) <= this.now();
  }

  isExpired(): boolean {
    const vote = this.activeVote();
    if (!vote || !vote.expires_at) return false;
    return new Date(vote.expires_at) <= this.now();
  }

  castVote(approve: boolean) {
    if (!this.authService.isLoggedIn()) {
      this.messageService.add({ severity: 'warn', summary: 'Bejelentkezés szükséges', detail: 'Kérjük, jelentkezzen be a szavazáshoz!' });
      return;
    }
    const vote = this.activeVote();
    if (!vote) return;

    this.modService.castModeratorVote(vote.id, approve).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Köszönjük!', detail: 'A szavazatát sikeresen rögzítettük.' });
        this.isMinimized.set(true);
        localStorage.setItem('vote_widget_minimized', 'true');
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: 'Hiba', detail: err.error?.detail || 'Sikertelen szavazás.' });
      }
    });
  }

  toggleMinimize() {
    const newState = !this.isMinimized();
    this.isMinimized.set(newState);
    localStorage.setItem('vote_widget_minimized', newState.toString());
  }
}
