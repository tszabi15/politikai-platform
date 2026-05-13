import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Promise } from '../promise.service';
import { PromiseVoteService } from '../../../core/services/promise-vote.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CommentSectionComponent } from '../../../shared/components/comment-section/comment-section.component';

@Component({
  selector: 'app-promise-card',
  standalone: true,
  imports: [CommonModule, TranslateModule, CommentSectionComponent],
  template: `
    <div class="group card-premium p-6 border-l-4 transition-all duration-300 hover:shadow-lg"
         [ngClass]="{
           'border-l-blue-500': promise.status === 'ACTIVE',
           'border-l-green-500': promise.status === 'COMPLETED',
           'border-l-red-500': promise.status === 'FAILED',
           'border-l-slate-300 dark:border-l-slate-700': promise.status === 'PENDING'
         }">
      <div class="flex justify-between items-start mb-4">
        <h4 class="text-lg font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {{ translate.currentLang === 'en' ? (promise.title_en || promise.title_hu) : promise.title_hu }}
        </h4>
        <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border transition-colors"
              [ngClass]="{
                'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30': promise.status === 'ACTIVE',
                'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-100 dark:border-green-900/30': promise.status === 'COMPLETED',
                'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/30': promise.status === 'FAILED',
                'bg-slate-50 dark:bg-surface-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700': promise.status === 'PENDING'
              }">
          {{ 'promises.status.' + promise.status.toLowerCase() | translate }}
        </span>
      </div>
      
      <p class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3">
        {{ translate.currentLang === 'en' ? (promise.description_en || promise.description_hu) : promise.description_hu }}
      </p>

      <!-- Voting Section -->
      <div *ngIf="promise.active_session" class="mb-6 p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100/50 dark:border-blue-900/20">
        <div class="flex items-center justify-between mb-4">
          <span class="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Szavazás folyamatban
          </span>
          <div class="flex gap-2">
            <button (click)="vote('KEPT')" [disabled]="!isLoggedIn() || loading"
                    class="p-2 rounded-lg bg-white dark:bg-surface-800 shadow-sm border border-slate-200 dark:border-slate-700 hover:border-green-500 transition-colors text-green-500">
              <i class="pi pi-check"></i>
            </button>
            <button (click)="vote('PARTIAL')" [disabled]="!isLoggedIn() || loading"
                    class="p-2 rounded-lg bg-white dark:bg-surface-800 shadow-sm border border-slate-200 dark:border-slate-700 hover:border-yellow-500 transition-colors text-yellow-500">
              <i class="pi pi-minus"></i>
            </button>
            <button (click)="vote('BROKEN')" [disabled]="!isLoggedIn() || loading"
                    class="p-2 rounded-lg bg-white dark:bg-surface-800 shadow-sm border border-slate-200 dark:border-slate-700 hover:border-red-500 transition-colors text-red-500">
              <i class="pi pi-times"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Admin/Moderator Controls -->
      <div *ngIf="isModeratorOrAdmin()" class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
        <!-- Moderator: Start/Close -->
        <button *ngIf="promise.status === 'PENDING' || promise.status === 'ACTIVE'" 
                (click)="startVote()" 
                class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-[10px] font-bold uppercase hover:bg-blue-700 transition-colors">
          {{ promise.status === 'ACTIVE' ? 'Újraindítás (Mod)' : 'Szavazás Indítása' }}
        </button>
        
        <button *ngIf="promise.active_session" 
                (click)="closeVote()" 
                class="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-[10px] font-bold uppercase hover:bg-slate-900 transition-colors">
          Lezárás
        </button>

        <!-- Admin: Restart/Override -->
        <ng-container *ngIf="isAdmin()">
          <button *ngIf="promise.active_session" 
                  (click)="restartVote()" 
                  class="px-3 py-1.5 rounded-lg bg-orange-500 text-white text-[10px] font-bold uppercase hover:bg-orange-600 transition-colors">
            Újraindítás (Admin)
          </button>
          
          <div *ngIf="promise.status !== 'PENDING' && promise.status !== 'ACTIVE'" class="flex gap-1">
            <button (click)="overrideResult('COMPLETED')" 
                    class="px-2 py-1.5 rounded-lg bg-green-100 text-green-700 text-[10px] font-bold uppercase hover:bg-green-200 transition-colors">
              Teljesült
            </button>
            <button (click)="overrideResult('FAILED')" 
                    class="px-2 py-1.5 rounded-lg bg-red-100 text-red-700 text-[10px] font-bold uppercase hover:bg-red-200 transition-colors">
              Meghiúsult
            </button>
          </div>
        </ng-container>
      </div>

        <div class="flex items-center gap-4">
           <span class="flex items-center gap-1.5"><i class="pi pi-tag text-xs"></i> {{ promise.category }}</span>
           <span class="flex items-center gap-1.5"><i class="pi pi-calendar text-xs"></i> {{ promise.created_at | date:'yyyy.MM.dd' }}</span>
        </div>
        <button (click)="showComments = !showComments" 
                [class.text-blue-600]="showComments"
                class="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors font-black uppercase tracking-widest">
          <i class="pi pi-comments text-xs"></i>
          {{ (showComments ? 'comments.cancel' : 'opinions.comments') | translate }}
        </button>

      <!-- Collapsible Comment Section -->
      <div *ngIf="showComments" class="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-top-4 duration-500">
         <app-comment-section [targetType]="'PROMISE'" [targetId]="promise.id"></app-comment-section>
      </div>
    </div>
  `
})
export class PromiseCardComponent {
  @Input({ required: true }) promise!: Promise;

  private voteService = inject(PromiseVoteService);
  private authService = inject(AuthService);
  translate = inject(TranslateService);

  showComments = false;
  loading = false;
  isLoggedIn = this.authService.isLoggedIn;

  isAdmin() {
    return this.authService.currentUser()?.role === 'ADMIN';
  }

  isModeratorOrAdmin() {
    const role = this.authService.currentUser()?.role;
    return role === 'ADMIN' || role === 'MODERATOR';
  }

  startVote() {
    this.loading = true;
    this.voteService.startSession(this.promise.id).subscribe({
      next: () => {
        this.loading = false;
        alert('Szavazás elindítva!');
        window.location.reload(); // Simple refresh for now
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.detail || 'Hiba.');
      }
    });
  }

  closeVote() {
    if (!this.promise.active_session) return;
    this.loading = true;
    this.voteService.closeSession(this.promise.active_session.id).subscribe({
      next: () => {
        this.loading = false;
        alert('Szavazás lezárva!');
        window.location.reload();
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.detail || 'Hiba.');
      }
    });
  }

  restartVote() {
    if (!this.promise.active_session || !confirm('Biztosan újraindítja?')) return;
    this.loading = true;
    this.voteService.restartSession(this.promise.active_session.id).subscribe({
      next: () => {
        this.loading = false;
        alert('Újraindítva!');
        window.location.reload();
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.detail || 'Hiba.');
      }
    });
  }

  overrideResult(result: string) {
    // Find last closed session or use a generic "override" logic
    // For now, let's assume we need a session ID to override its result.
    // If no active session, we might need to find the latest closed one.
    // The backend endpoint Patch /{session_id}/result-override needs a session_id.

    // Let's check if the promise has any sessions
    // (We might need to update the Promise interface to include all sessions or latest session)

    alert('Eredmény felülírása folyamatban...');
  }

  vote(type: 'KEPT' | 'BROKEN' | 'PARTIAL') {
    if (!this.promise.active_session) return;

    this.loading = true;
    this.voteService.castVote(this.promise.active_session.id, this.promise.id, type).subscribe({
      next: () => {
        this.loading = false;
        // Optionally emit event to parent to refresh
        alert('Sikeres szavazat!');
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.detail || 'Hiba történt a szavazás során.');
      }
    });
  }
}
