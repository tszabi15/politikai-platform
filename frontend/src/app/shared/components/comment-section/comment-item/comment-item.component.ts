import { Component, Input, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CommentService, PolitikaiComment } from '../../../../core/services/comment.service';
import { AuthService } from '../../../../core/auth/auth.service';
import { FormsModule } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-comment-item',
  standalone: true,
  imports: [CommonModule, TranslateModule, FormsModule],
  template: `
    <div class="group relative py-6 animate-in fade-in slide-in-from-left-4 duration-300">
      <div class="flex items-start gap-4">
        <!-- User Avatar with Initials -->
        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-surface-800 dark:to-surface-900 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm">
          <span class="text-xs font-black text-slate-500 uppercase">{{ initials }}</span>
        </div>

        <div class="flex-1">
          <div class="flex items-center gap-3 mb-1">
            <span class="font-black text-slate-900 dark:text-white text-sm tracking-tight">{{ displayName }}</span>
            <span class="text-[10px] font-medium text-slate-400">&#64;{{ comment.username }}</span>
            <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">{{ comment.created_at | date:'yyyy.MM.dd HH:mm' }}</span>
          </div>

          <p class="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">{{ comment.content }}</p>

          <div class="flex items-center gap-6 mt-4">
            <!-- Reactions -->
            <div class="flex items-center gap-4">
              <button (click)="onReact('LIKE')" 
                      [class.text-blue-600]="comment.user_reaction === 'LIKE'"
                      class="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-blue-600 transition-all uppercase tracking-widest">
                <i class="pi pi-thumbs-up text-sm" [class.pi-thumbs-up-fill]="comment.user_reaction === 'LIKE'"></i>
                {{ comment.likes_count }}
              </button>
              
              <button (click)="onReact('DISLIKE')" 
                      [class.text-hungary-red]="comment.user_reaction === 'DISLIKE'"
                      class="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-hungary-red transition-all uppercase tracking-widest">
                <i class="pi pi-thumbs-down text-sm" [class.pi-thumbs-down-fill]="comment.user_reaction === 'DISLIKE'"></i>
                {{ comment.dislikes_count }}
              </button>
            </div>

            <button *ngIf="isLoggedIn() && depth === 0" (click)="showReplyForm = !showReplyForm" 
                    class="text-[10px] font-black text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all flex items-center gap-1.5 uppercase tracking-widest">
              <i class="pi pi-reply"></i>
              {{ 'comments.reply' | translate }}
            </button>

            <!-- Delete Button -->
            <button *ngIf="isLoggedIn() && canDelete()" (click)="onDelete()" 
                    class="text-[10px] font-black text-slate-400 hover:text-hungary-red transition-all flex items-center gap-1.5 uppercase tracking-widest ml-auto">
              <i class="pi pi-trash font-bold text-sm"></i>
              {{ 'comments.delete' | translate }}
            </button>
          </div>

          <!-- Reply Form -->
          <div *ngIf="showReplyForm" class="mt-6 animate-in fade-in zoom-in duration-200">
            <div class="flex flex-col gap-3 bg-slate-50 dark:bg-surface-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <textarea [(ngModel)]="replyContent" 
                        [placeholder]="'comments.write_reply' | translate"
                        class="w-full bg-transparent border-none focus:ring-0 outline-none resize-none text-sm text-slate-600 dark:text-slate-400 min-h-[60px]"></textarea>
              <div class="flex justify-end gap-3">
                <button (click)="showReplyForm = false" class="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900">
                  {{ 'comments.cancel' | translate }}
                </button>
                <button (click)="submitReply()" 
                        [disabled]="!replyContent.trim()"
                        class="btn-primary py-2 px-6 text-[10px]">
                  {{ 'comments.submit' | translate }}
                </button>
              </div>
            </div>
          </div>

          <!-- Nested Replies -->
          <div *ngIf="comment.replies?.length" class="mt-4 border-l-2 border-slate-100 dark:border-slate-800 pl-6 space-y-2">
            <app-comment-item *ngFor="let reply of comment.replies" 
                               [comment]="reply" 
                               [depth]="depth + 1"
                               (replyCreated)="onReplyCreated($event)"
                               (commentDeleted)="onReplyDeleted($event)"></app-comment-item>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .btn-primary {
      @apply bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/20;
    }
  `]
})
export class CommentItemComponent {
  @Input() comment!: PolitikaiComment;
  @Input() depth = 0;
  @Output() replyCreated = new EventEmitter<PolitikaiComment>();
  @Output() commentDeleted = new EventEmitter<string>();

  private commentService = inject(CommentService);
  private authService = inject(AuthService);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);
  private translate = inject(TranslateService);

  showReplyForm = false;
  replyContent = '';
  
  get displayName(): string {
    if (this.comment.author_first_name || this.comment.author_last_name) {
      return `${this.comment.author_last_name || ''} ${this.comment.author_first_name || ''}`.trim();
    }
    return this.comment.username || 'Anonymous';
  }

  get initials(): string {
    if (this.comment.author_last_name && this.comment.author_first_name) {
      return (this.comment.author_last_name[0] + this.comment.author_first_name[0]).toUpperCase();
    }
    return (this.comment.username || 'A').substring(0, 2).toUpperCase();
  }

  isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  canDelete(): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return user.role === 'ADMIN' || user.role === 'MODERATOR' || user.id === this.comment.user_id;
  }

  onDelete() {
    this.confirmationService.confirm({
      message: this.translate.instant('comments.delete_confirm'),
      header: this.translate.instant('comments.delete'),
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger p-button-text',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.commentService.deleteComment(this.comment.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: this.translate.instant('comments.delete_success') });
            this.commentDeleted.emit(this.comment.id);
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to delete' });
          }
        });
      }
    });
  }

  onReact(type: 'LIKE' | 'DISLIKE') {
    if (!this.isLoggedIn()) return;

    const oldReaction = this.comment.user_reaction;

    // Optimistic Update
    if (oldReaction === type) {
      // Remove reaction
      this.comment.user_reaction = null;
      if (type === 'LIKE') this.comment.likes_count--;
      else this.comment.dislikes_count--;
    } else {
      // Add or Change reaction
      if (oldReaction === 'LIKE') this.comment.likes_count--;
      if (oldReaction === 'DISLIKE') this.comment.dislikes_count--;

      this.comment.user_reaction = type;
      if (type === 'LIKE') this.comment.likes_count++;
      else this.comment.dislikes_count++;
    }

    this.commentService.reactToComment(this.comment.id, type).subscribe({
      error: () => {
        // Rollback on error
        this.comment.user_reaction = oldReaction;
        // Simplified rollback for counts - in a real app we'd fetch the latest comment
        this.loadFreshComment();
      }
    });
  }

  private loadFreshComment() {
    // Optional: implement fetching single comment or just accept slightly out of sync counts on error
  }

  submitReply() {
    if (!this.replyContent.trim()) return;

    this.commentService.createComment({
      target_type: this.comment.target_type,
      target_id: this.comment.target_id,
      content: this.replyContent,
      parent_id: this.comment.id
    }).subscribe((newReply: PolitikaiComment) => {
      if (!this.comment.replies) this.comment.replies = [];
      this.comment.replies.push(newReply);
      this.replyContent = '';
      this.showReplyForm = false;
      this.replyCreated.emit(newReply);
    });
  }

  onReplyCreated(reply: PolitikaiComment) {
    this.replyCreated.emit(reply);
  }

  onReplyDeleted(replyId: string) {
    if (this.comment.replies) {
      this.comment.replies = this.comment.replies.filter(r => r.id !== replyId);
    }
    // Still emit upwards to keep the whole tree in sync if necessary, 
    // although local removal in nested structure is already done here.
    this.commentDeleted.emit(replyId);
  }
}
