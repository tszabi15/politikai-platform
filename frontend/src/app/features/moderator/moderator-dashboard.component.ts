import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ModerationService, AuditLog, ModeratorVote } from '../../core/services/moderation.service';
import { AuthService } from '../../core/auth/auth.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-moderator-dashboard',
  standalone: true,
  imports: [CommonModule, TranslateModule, FormsModule],
  providers: [],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-12">
      <div class="mb-12">
        <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
          Moderátori <span class="text-hungary-green">Vezérlőpult</span>
        </h1>
        <p class="text-slate-500 dark:text-slate-400">
          Adminisztratív műveletek, moderáció és rendszertevékenységek kezelése.
        </p>
      </div>

        <!-- Main Grid for Moderator Actions -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Politician Linking -->
          <section class="card-premium p-8">
            <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6">Politikus Összekapcsolása</h2>
            <p class="text-xs text-slate-500 mb-6 font-bold uppercase tracking-widest">Regisztrált felhasználó hitelesítése politikusként.</p>
            <div class="flex flex-col gap-4">
               <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <input [(ngModel)]="linkUserId" placeholder="Felhasználó ID" class="bg-slate-50 dark:bg-surface-900 border-none rounded-xl p-4 text-slate-900 dark:text-white">
                 <input [(ngModel)]="linkPoliticianId" placeholder="Politikus ID (UUID)" class="bg-slate-50 dark:bg-surface-900 border-none rounded-xl p-4 text-slate-900 dark:text-white">
               </div>
               <button (click)="linkPolitician()" class="btn-primary py-4 px-8 bg-blue-600 hover:bg-blue-700">Összekapcsolás</button>
            </div>
          </section>

          <!-- Moderator Removal Votes -->
          <section class="card-premium p-8 lg:col-span-2">
            <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6">Moderátor Eltávolítási Szavazások</h2>
            <div class="space-y-4">
              <div *ngIf="removalVotes().length === 0" class="text-center py-12 text-slate-400 font-medium">
                Nincs folyamatban lévő szavazás.
              </div>
              <div *ngFor="let vote of removalVotes()" class="p-6 bg-slate-50 dark:bg-surface-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div class="flex justify-between items-start mb-4">
                  <div>
                    <div class="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">{{ vote.status }}</div>
                    <div class="font-bold text-slate-900 dark:text-white">Célpont: {{ vote.target_moderator_id }}</div>
                  </div>
                  <div class="text-[10px] text-slate-400 font-bold">{{ vote.created_at | date:'yyyy.MM.dd' }}</div>
                </div>
                <div class="grid grid-cols-2 gap-4 mb-6">
                  <div class="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl">
                    <div class="text-[10px] font-black text-green-600 uppercase mb-1">Mellette</div>
                    <div class="text-lg font-black text-green-700">{{ vote.votes_for }}</div>
                  </div>
                  <div class="p-3 bg-red-50 dark:bg-red-900/10 rounded-xl">
                    <div class="text-[10px] font-black text-red-600 uppercase mb-1">Ellene</div>
                    <div class="text-lg font-black text-red-700">{{ vote.votes_against }}</div>
                  </div>
                </div>
                <div *ngIf="vote.status === 'PENDING'" class="flex gap-2">
                  <button (click)="castVote(vote.id, true)" class="flex-1 py-2 bg-green-600 text-white rounded-lg font-bold text-xs">Voksolás (Igen)</button>
                  <button (click)="castVote(vote.id, false)" class="flex-1 py-2 bg-red-600 text-white rounded-lg font-bold text-xs">Voksolás (Nem)</button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Audit Logs -->
        <div class="mt-8">
          <section class="card-premium p-8 h-[600px] flex flex-col">
            <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6">Audit Napló</h2>
            <div class="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              <div *ngFor="let log of auditLogs()" class="p-4 bg-slate-50 dark:bg-surface-900 rounded-xl border-l-4 border-blue-600">
                <div class="flex justify-between items-start mb-2">
                  <span class="text-[10px] font-black text-blue-600 uppercase tracking-widest">{{ log.action }}</span>
                  <span class="text-[10px] text-slate-400 font-bold">{{ log.created_at | date:'HH:mm:ss' }}</span>
                </div>
                <p class="text-xs text-slate-700 dark:text-slate-300 font-medium mb-1">{{ log.details }}</p>
                <div class="text-[9px] text-slate-400 uppercase tracking-tight">Kezdeményezte: {{ log.user_id.substring(0,8) }}...</div>
              </div>
            </div>
          </section>
        </div>
    </div>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { 
      background: #e2e8f0; 
      border-radius: 10px;
    }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; }
  `]
})
export class ModeratorDashboardComponent implements OnInit {
  private modService = inject(ModerationService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  auditLogs = signal<AuditLog[]>([]);
  removalVotes = signal<ModeratorVote[]>([]);
  linkUserId = '';
  linkPoliticianId = '';
  isAdmin = signal<boolean>(false);

  ngOnInit() {
    const user = this.authService.currentUser();
    this.isAdmin.set(user?.role === 'ADMIN');
    this.loadAuditLogs();
    this.loadRemovalVotes();
  }

  loadAuditLogs() {
    this.modService.getAuditLogs().subscribe({
      next: (data: AuditLog[]) => this.auditLogs.set(data)
    });
  }

  loadRemovalVotes() {
    this.modService.getRemovalVotes().subscribe({
      next: (data: ModeratorVote[]) => this.removalVotes.set(data)
    });
  }

  castVote(voteId: string, approve: boolean) {
    this.modService.castModeratorVote(voteId, approve).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: 'Szavazat leadva.' });
        this.loadRemovalVotes();
        this.loadAuditLogs();
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Sikertelen szavazás: ' + (err.error?.detail || 'Hiba történt.') });
      }
    });
  }

  linkPolitician() {
    if (!this.linkUserId || !this.linkPoliticianId) {
      this.messageService.add({ severity: 'warn', summary: 'Hiányzó adatok', detail: 'Kérjük, adja meg a felhasználó és a politikus azonosítóját!' });
      return;
    }
    this.modService.linkPolitician(this.linkUserId, this.linkPoliticianId).subscribe({
      next: (res: any) => {
        this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: res.message });
        this.linkUserId = '';
        this.linkPoliticianId = '';
        this.loadAuditLogs();
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Sikertelen összekapcsolás: ' + (err.error?.detail || 'Hiba történt.') });
      }
    });
  }
}
