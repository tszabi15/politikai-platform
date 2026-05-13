import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ModerationService, ModeratorVote } from '../../../core/services/moderation.service';
import { AuthService } from '../../../core/auth/auth.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-moderator-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, ConfirmDialogModule, ToastModule],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-12">
      <!-- Page Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-slate-100 dark:border-slate-800 pb-8">
        <div>
          <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
            Moderátorok Kezelése
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            Adminisztrátori felület a platform moderátorainak felügyeletéhez és eltávolítási szavazások kezeléséhez.
          </p>
        </div>
        <button (click)="loadActiveVotes()" 
                class="flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-slate-200 dark:shadow-none">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          Szavazások Frissítése
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-12">
          
          <!-- Live/Scheduled Votes Section -->
          <div *ngIf="activeVotes().length > 0">
            <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <span class="w-1.5 h-6 bg-red-600 rounded-full"></span>
              Folyamatban lévő ügyek
            </h2>
            
            <div class="grid grid-cols-1 gap-6">
              <div *ngFor="let vote of activeVotes()" 
                   class="card-premium p-6 border-l-4 overflow-hidden relative"
                   [ngClass]="isLive(vote) ? 'border-red-600 bg-white shadow-red-100/50' : 'border-amber-500 bg-amber-50/30 shadow-amber-100/30'">
                
                <div class="flex justify-between items-start mb-6 relative z-10">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-xl bg-slate-100 dark:bg-surface-900 flex items-center justify-center text-slate-600">
                      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                    </div>
                    <div>
                      <h3 class="font-black text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                        Eltávolítási Szavazás
                        <span *ngIf="isLive(vote)" class="text-[9px] px-2 py-0.5 bg-red-100 text-red-600 rounded-full font-black uppercase tracking-widest">Live</span>
                        <span *ngIf="!isLive(vote)" class="text-[9px] px-2 py-0.5 bg-amber-100 text-amber-600 rounded-full font-black uppercase tracking-widest">Scheduled</span>
                      </h3>
                      <p class="text-[10px] text-slate-400 font-bold uppercase mt-0.5 tracking-tighter">VOTE_UUID: {{ vote.id }}</p>
                    </div>
                  </div>
                  
                  <!-- Trash / Cancel Action Area -->
                  <div class="flex gap-2">
                    <button (click)="$event.stopPropagation(); cancelVote(vote.id)" 
                            class="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all cursor-pointer border border-transparent hover:border-red-200"
                            title="Szavazás törlése">
                      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white/50 dark:bg-black/20 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div class="space-y-4">
                    <div *ngIf="isLive(vote)">
                      <div class="flex justify-between items-end mb-2">
                        <span class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Aktuális Állás</span>
                        <span class="text-[10px] font-black text-rose-500">{{ getVotePercentage(vote, false) | number:'1.0-0' }}% Eltávolítás</span>
                      </div>
                      <div class="h-4 w-full bg-slate-100 dark:bg-surface-900 rounded-full overflow-hidden flex shadow-inner border border-slate-200/50 dark:border-slate-800">
                        <div class="bg-emerald-500 h-full transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.3)]" [style.width.%]="getVotePercentage(vote, true)"></div>
                        <div class="bg-rose-500 h-full transition-all duration-1000 shadow-[0_0_10px_rgba(244,63,94,0.3)]" [style.width.%]="getVotePercentage(vote, false)"></div>
                      </div>
                      <div class="flex justify-between mt-3 px-1 text-[10px] font-bold">
                        <span class="text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 uppercase">
                          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Maradjon: {{ vote.votes_for }}
                        </span>
                        <span class="text-rose-700 dark:text-rose-400 flex items-center gap-1.5 uppercase">
                          Bontson szövetséget: {{ vote.votes_against }}
                          <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        </span>
                      </div>
                    </div>
                    <div *ngIf="!isLive(vote)" class="flex items-center gap-4 text-amber-600">
                      <div class="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      </div>
                      <div>
                        <p class="text-[9px] font-black uppercase text-amber-500 tracking-widest">Szavazás Ütemezve</p>
                        <p class="text-sm font-black text-slate-800 dark:text-slate-200">{{ vote.starts_at | date:'yyyy.MM.dd HH:mm' }}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <button (click)="$event.stopPropagation(); resolveVote(vote.id)"
                            class="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:shadow-2xl hover:translate-y-[-2px] active:translate-y-0 transition-all cursor-pointer">
                      {{ isLive(vote) ? 'Szavazás Lezárása' : 'Indítás Azonnal' }}
                    </button>
                    <p class="text-[9px] text-center text-slate-400 font-bold uppercase mt-3 tracking-tighter">Kiértékelés 70%-os küszöbbel</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Active Moderators Section -->
          <div>
            <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <span class="w-1.5 h-6 bg-blue-600 rounded-full"></span>
              Aktív Moderátorok
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div *ngFor="let mod of moderators()" 
                   class="card-premium p-7 flex flex-col group hover:border-blue-500/30 transition-all duration-500 bg-white dark:bg-surface-900">
                <div class="flex items-center gap-5 mb-8">
                  <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-500/30 group-hover:rotate-3 transition-transform">
                    {{ mod.username.substring(0, 2).toUpperCase() }}
                  </div>
                  <div>
                    <h3 class="text-xl font-black text-slate-900 dark:text-white tracking-tight">{{ mod.username }}</h3>
                    <div class="flex items-center gap-2 mt-1">
                      <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span class="text-[10px] font-black text-blue-600 uppercase tracking-widest">Platform Moderátor</span>
                    </div>
                  </div>
                </div>

                <div class="space-y-3 mb-10 bg-slate-50 dark:bg-surface-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div class="flex justify-between items-center text-[10px] font-bold">
                    <span class="text-slate-400 uppercase tracking-widest">Azonosító</span>
                    <span class="text-slate-600 dark:text-slate-400 font-mono text-[9px]">{{ mod.id }}</span>
                  </div>
                  <div class="flex justify-between items-center text-[10px] font-bold">
                    <span class="text-slate-400 uppercase tracking-widest">Kinevezve</span>
                    <span class="text-slate-700 dark:text-slate-300">{{ mod.created_at | date:'yyyy.MM.dd' }}</span>
                  </div>
                </div>

                <div class="space-y-4">
                  <div class="grid grid-cols-1 gap-4">
                    <div class="flex flex-col gap-2">
                      <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kezdés időpontja</label>
                      <input type="datetime-local" [(ngModel)]="startsAt[mod.id]" 
                             class="w-full bg-slate-50 dark:bg-surface-950 border-2 border-slate-100 dark:border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white transition-all outline-none">
                    </div>
                    <div class="flex flex-col gap-2">
                      <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lejárat időpontja (opcionális)</label>
                      <input type="datetime-local" [(ngModel)]="expiresAt[mod.id]" 
                             class="w-full bg-slate-50 dark:bg-surface-950 border-2 border-slate-100 dark:border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white transition-all outline-none">
                    </div>
                  </div>
                  <button (click)="$event.stopPropagation(); initiateRemoval(mod.id)"
                          class="w-full py-4.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-[11px] uppercase tracking-[0.15em] transition-all shadow-xl shadow-rose-500/20 hover:shadow-2xl hover:translate-y-[-2px] active:translate-y-0 cursor-pointer">
                    Szavazás Ütemezése
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar / Stats -->
        <div class="lg:col-span-1 space-y-6">
          <div class="card-premium p-8 bg-slate-900 border-none shadow-2xl relative overflow-hidden group">
            <div class="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-700"></div>
            <h3 class="text-white font-black text-base mb-8 relative flex items-center gap-3">
              <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
              Rendszer Állapot
            </h3>
            <div class="space-y-8 relative">
              <div class="flex items-center justify-between border-b border-slate-800 pb-6">
                <div>
                  <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none">Összes Moderátor</p>
                  <p class="text-4xl font-black text-white leading-none">{{ moderators().length }}</p>
                </div>
                <div class="p-3 rounded-2xl bg-slate-800 text-blue-400">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none">Folyamatban lévő voksok</p>
                  <p class="text-4xl font-black text-rose-500 leading-none">{{ activeVotes().length }}</p>
                </div>
                <div class="p-3 rounded-2xl bg-slate-800 text-rose-400">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card-premium p-8 bg-white dark:bg-surface-900 border border-slate-100 dark:border-slate-800">
            <h3 class="text-slate-900 dark:text-white font-black mb-8 text-xs uppercase tracking-[0.25em] flex items-center justify-between">
              Szabályzat
              <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </h3>
            <div class="space-y-6">
              <div class="flex gap-4 group">
                <div class="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-black text-xs transition-colors group-hover:bg-blue-600 group-hover:text-white">1</div>
                <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">Bármely <span class="font-bold text-slate-900 dark:text-white">Adminisztrátor</span> törölhet egy folyamatban lévő szavazást eredményhirdetés nélkül.</p>
              </div>
              <div class="flex gap-4 group">
                <div class="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 font-black text-xs transition-colors group-hover:bg-blue-600 group-hover:text-white">2</div>
                <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">Az eltávolításhoz a szavazatok legalább <span class="font-black text-rose-500">70.1%</span>-a kell, hogy a távozás mellett voksoljon.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ModeratorListComponent implements OnInit {
  private modService = inject(ModerationService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  moderators = signal<any[]>([]);
  activeVotes = signal<ModeratorVote[]>([]);
  startsAt: { [key: string]: string } = {};
  expiresAt: { [key: string]: string } = {};

  ngOnInit() {
    this.loadModerators();
    this.loadActiveVotes();
  }

  loadModerators() {
    this.modService.getModerators().subscribe({
      next: (data) => {
        this.moderators.set(data);
        data.forEach(m => {
          if (!this.startsAt[m.id]) this.startsAt[m.id] = '';
          if (!this.expiresAt[m.id]) this.expiresAt[m.id] = '';
        });
      }
    });
  }

  loadActiveVotes() {
    this.modService.getRemovalVotes().subscribe({
      next: (votes) => {
        this.activeVotes.set(votes);
      }
    });
  }

  initiateRemoval(moderatorId: string) {
    const sAt = this.startsAt[moderatorId];
    const eAt = this.expiresAt[moderatorId];
    
    let msg = 'Szavazás indítása';
    if (sAt) msg += ` ekkor: ${sAt}`;
    else msg += ' azonnal';
    if (eAt) msg += `, lejár: ${eAt}`;
    msg += '?';
    
    this.confirmationService.confirm({
      message: msg,
      header: 'Szavazás Kezdeményezése',
      icon: 'pi pi-exclamation-circle',
      acceptLabel: 'Indítás',
      rejectLabel: 'Mégse',
      accept: () => {
        this.modService.initiateRemovalVote(moderatorId, sAt || undefined, eAt || undefined).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Sikeres indítás', detail: 'Szavazási folyamat elindítva.' });
            this.loadActiveVotes();
          },
          error: (err: any) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: `Nem sikerült elindítani: ${err.status}` })
        });
      }
    });
  }

  resolveVote(voteId: string) {
    this.confirmationService.confirm({
      message: `Biztosan el szeretné távolítani ezt a moderátort?`,
      header: 'Szavazás Lezárása',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Lezárás',
      rejectLabel: 'Mégse',
      accept: () => {
        this.modService.resolveModeratorVote(voteId).subscribe({
          next: (res) => {
            const statusText = res.removed ? 'Moderátor eltávolítva.' : 'A moderátor a posztján maradt.';
            this.messageService.add({ severity: 'info', summary: 'Szavazás Lezárva', detail: statusText });
            this.loadActiveVotes();
            this.loadModerators();
          },
          error: (err: any) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: `Hiba a lezárásnál: ${err.status}` })
        });
      }
    });
  }

  cancelVote(voteId: string) {
    this.confirmationService.confirm({
      key: 'adminConfirm',
      message: 'FIGYELEM: Biztosan TÖRLI ezt a szavazást? Ezzel minden leadott voks elveszik.',
      header: 'Szavazás Törlése',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      acceptLabel: 'Törlés',
      rejectLabel: 'Mégse',
      accept: () => {
        console.log('[MODERATOR CONTROL] Attempting to cancel vote:', voteId);
        this.modService.cancelModeratorVote(voteId).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Törölve', detail: 'A szavazás véglegesen törlésre került.' });
            this.loadActiveVotes();
          },
          error: (err: any) => {
            console.error('[MODERATOR CONTROL] Error cancelling vote:', err);
            this.messageService.add({ severity: 'error', summary: 'Sikertelen törlés', detail: `Hiba: ${err.status}` });
          }
        });
      }
    });
  }

  isLive(vote: ModeratorVote): boolean {
    if (!vote.starts_at) return true;
    return new Date(vote.starts_at) <= new Date();
  }

  getVotePercentage(vote: ModeratorVote, forApprove: boolean): number {
    const total = (vote.votes_for || 0) + (vote.votes_against || 0);
    if (total === 0) return 50;
    return forApprove 
      ? (vote.votes_for / total) * 100 
      : (vote.votes_against / total) * 100;
  }
}
