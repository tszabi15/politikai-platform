import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { OpinionService, PolitikaiPost } from '../../../core/services/opinion.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CommentSectionComponent } from '../../../shared/components/comment-section/comment-section.component';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-post-detail',
    standalone: true,
    imports: [CommonModule, TranslateModule, RouterLink, CommentSectionComponent, ConfirmDialogModule, ToastModule],
    providers: [ConfirmationService, MessageService],
    template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <!-- Back link -->
      <a routerLink="/posts"
         class="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors text-xs font-black uppercase tracking-widest mb-8">
        <i class="pi pi-arrow-left text-xs"></i>
        {{ 'posts.title' | translate }}
      </a>

      <!-- Loading skeleton -->
      <div *ngIf="loading()" class="card-premium p-8 animate-pulse space-y-4">
        <div class="h-8 bg-slate-100 dark:bg-surface-800 rounded w-3/4"></div>
        <div class="h-4 bg-slate-100 dark:bg-surface-800 rounded w-1/4"></div>
        <div class="h-32 bg-slate-100 dark:bg-surface-800 rounded"></div>
      </div>

      <!-- Error state -->
      <div *ngIf="error()" class="card-premium p-12 text-center">
        <i class="pi pi-exclamation-circle text-4xl text-slate-300 mb-4"></i>
        <p class="text-slate-500 font-bold">A bejegyzés nem található.</p>
        <a routerLink="/posts" class="mt-4 inline-block text-blue-600 text-sm font-bold">← Vissza a posztokhoz</a>
      </div>

      <!-- Post content -->
      <div *ngIf="!loading() && post()" class="space-y-8 animate-in fade-in slide-in-from-top-4 duration-300">
        <div class="card-premium p-8">

          <!-- Author & Date -->
          <div class="flex items-center gap-4 mb-6">
            <div class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center font-black text-white shadow-lg shadow-blue-500/20">
              {{ initials }}
            </div>
            <div>
               <div class="flex items-center gap-2">
                  <span class="font-black text-slate-900 dark:text-white tracking-tight">{{ displayName }}</span>
                  <span class="text-[10px] font-medium text-slate-400">&#64;{{ post()?.username }}</span>
               </div>
              <div class="text-[10px] text-slate-400 font-black uppercase tracking-widest">{{ post()!.created_at | date:'yyyy.MM.dd HH:mm' }}</div>
            </div>

            <!-- Delete Post Button -->
            <div *ngIf="isLoggedIn() && canDelete()" class="ml-auto">
              <button (click)="onDelete()" 
                      class="flex items-center gap-2 text-slate-400 hover:text-hungary-red transition-all font-black text-[10px] uppercase tracking-widest border border-slate-100 dark:border-slate-800 px-4 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10">
                <i class="pi pi-trash"></i>
                {{ 'opinions.delete' | translate }}
              </button>
            </div>
          </div>

          <!-- Title -->
          <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-6">
            {{ post()!.title }}
          </h1>

          <!-- Content -->
          <div class="prose prose-slate dark:prose-invert max-w-none">
            <p class="text-slate-600 dark:text-slate-300 leading-relaxed text-base font-medium whitespace-pre-wrap">{{ post()!.content }}</p>
          </div>

          <!-- Reactions bar -->
          <div class="flex items-center gap-6 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <!-- LIKE -->
            <button (click)="reactToPost('LIKE')"
                    [class.text-blue-600]="post()!.user_reaction === 'LIKE'"
                    [disabled]="!isLoggedIn()"
                    class="flex items-center gap-2 text-slate-400 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-black text-xs uppercase tracking-widest group/btn">
              <div class="w-9 h-9 rounded-full bg-slate-50 dark:bg-surface-800 flex items-center justify-center group-hover/btn:bg-blue-50 dark:group-hover/btn:bg-blue-900/20 transition-colors border border-slate-200 dark:border-slate-700">
              <i [class]="'pi text-base ' + (post()!.user_reaction === 'LIKE' ? 'pi-thumbs-up-fill text-blue-600' : 'pi-thumbs-up')"></i>
              </div>
              <span>{{ post()!.likes || 0 }}</span>
            </button>

            <!-- DISLIKE -->
            <button (click)="reactToPost('DISLIKE')"
                    [class.text-red-500]="post()!.user_reaction === 'DISLIKE'"
                    [disabled]="!isLoggedIn()"
                    class="flex items-center gap-2 text-slate-400 hover:text-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-black text-xs uppercase tracking-widest group/btn">
              <div class="w-9 h-9 rounded-full bg-slate-50 dark:bg-surface-800 flex items-center justify-center group-hover/btn:bg-red-50 dark:group-hover/btn:bg-red-900/20 transition-colors border border-slate-200 dark:border-slate-700">
              <i [class]="'pi text-base ' + (post()!.user_reaction === 'DISLIKE' ? 'pi-thumbs-down-fill text-red-500' : 'pi-thumbs-down')"></i>
              </div>
              <span>{{ post()!.dislikes || 0 }}</span>
            </button>

            <div *ngIf="!isLoggedIn()" class="ml-auto text-xs text-slate-400 font-medium italic">
              A reakcióhoz bejelentkezés szükséges.
            </div>
          </div>
        </div>

        <!-- Comments Section -->
        <div class="card-premium p-8">
          <h2 class="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-6 flex items-center gap-2">
            <i class="pi pi-comments text-blue-600"></i>
            {{ 'posts.comments' | translate }}
          </h2>
          <app-comment-section [targetType]="'OPINION'" [targetId]="postId"></app-comment-section>
        </div>
      </div>
    </div>
  `,
})
export class PostDetailComponent implements OnInit {
    private postService = inject(OpinionService);
    private authService = inject(AuthService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private confirmationService = inject(ConfirmationService);
    private messageService = inject(MessageService);
    translate = inject(TranslateService);

    post = signal<PolitikaiPost | null>(null);
    loading = signal<boolean>(true);
    error = signal<boolean>(false);
    isLoggedIn = this.authService.isLoggedIn;
    postId = '';
    
    get displayName(): string {
        const p = this.post();
        if (!p) return 'Felhasználó';
        if (p.author_first_name || p.author_last_name) {
            return `${p.author_last_name || ''} ${p.author_first_name || ''}`.trim();
        }
        return p.username || 'Felhasználó';
    }

    get initials(): string {
        const p = this.post();
        if (!p) return 'U';
        if (p.author_last_name && p.author_first_name) {
            return (p.author_last_name[0] + p.author_first_name[0]).toUpperCase();
        }
        return (p.username || 'U').substring(0, 2).toUpperCase();
    }

    ngOnInit() {
        this.postId = this.route.snapshot.paramMap.get('id') || '';
        if (this.postId) {
            this.loadPost();
        } else {
            this.error.set(true);
            this.loading.set(false);
        }
    }

    loadPost() {
        this.loading.set(true);
        this.postService.getPost(this.postId).subscribe({
            next: (data) => {
                this.post.set(data);
                this.loading.set(false);
            },
            error: () => {
                this.error.set(true);
                this.loading.set(false);
            }
        });
    }

    canDelete(): boolean {
        const user = this.authService.currentUser();
        const post = this.post();
        if (!user || !post) return false;
        return user.role === 'ADMIN' || user.role === 'MODERATOR' || user.id === post.user_id;
    }

    onDelete() {
        this.confirmationService.confirm({
            message: this.translate.instant('opinions.delete_confirm'),
            header: this.translate.instant('opinions.delete'),
            icon: 'pi pi-exclamation-triangle',
            acceptButtonStyleClass: 'p-button-danger p-button-text',
            rejectButtonStyleClass: 'p-button-text',
            accept: () => {
                this.postService.deletePost(this.postId).subscribe({
                    next: () => {
                        this.messageService.add({ severity: 'success', summary: 'Success', detail: this.translate.instant('opinions.delete_success') });
                        setTimeout(() => this.router.navigate(['/posts']), 1500);
                    },
                    error: (err) => {
                        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to delete post' });
                    }
                });
            }
        });
    }

    reactToPost(type: 'LIKE' | 'DISLIKE') {
        if (!this.isLoggedIn() || !this.post()) return;

        const current = this.post()!;
        const oldReaction = current.user_reaction;

        // Optimistic update
        const updated = { ...current };
        if (oldReaction === type) {
            updated.user_reaction = null;
            if (type === 'LIKE') updated.likes--;
            else updated.dislikes--;
        } else {
            if (oldReaction === 'LIKE') updated.likes--;
            if (oldReaction === 'DISLIKE') updated.dislikes--;
            updated.user_reaction = type;
            if (type === 'LIKE') updated.likes++;
            else updated.dislikes++;
        }
        this.post.set(updated);

        this.postService.reactToPost(this.postId, type).subscribe({
            error: () => this.loadPost() // rollback on error
        });
    }
}
