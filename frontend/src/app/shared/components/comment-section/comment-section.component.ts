import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CommentService, PolitikaiComment, CommentCreate } from '../../../core/services/comment.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CommentItemComponent } from './comment-item/comment-item.component';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-comment-section',
  standalone: true,
  imports: [CommonModule, TranslateModule, CommentItemComponent, FormsModule, RouterLink, ConfirmDialogModule, ToastModule],
  providers: [ConfirmationService, MessageService],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="mt-24 border-t border-slate-100 dark:border-slate-800 pt-16">
      <h3 class="text-3xl font-black text-slate-900 dark:text-white mb-10 tracking-tight flex items-center gap-4">
        {{ 'comments.title' | translate }}
        <span class="text-slate-300 dark:text-slate-600 font-medium">{{ comments().length }}</span>
      </h3>

      <!-- Post Comment -->
      <div *ngIf="isLoggedIn()" class="bg-white dark:bg-surface-900 rounded-[2rem] p-8 border border-slate-100 dark:border-slate-800 mb-16 shadow-xl shadow-slate-200/50 dark:shadow-none relative overflow-hidden group">
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-hungary-red/50 opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
        <div class="flex items-start gap-6">
          <div class="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-800/30">
            <i class="pi pi-user text-blue-600"></i>
          </div>
          <div class="flex-1 space-y-6">
            <textarea [(ngModel)]="newCommentContent" 
                      [placeholder]="'comments.placeholder' | translate"
                      class="w-full bg-transparent border-none p-0 focus:ring-0 outline-none transition-all placeholder-slate-300 dark:placeholder-slate-600 font-bold text-lg resize-none min-h-[120px] text-slate-900 dark:text-white"></textarea>
            <div class="flex justify-end pt-4 border-t border-slate-50 dark:border-slate-800/50">
              <button (click)="submitComment()" 
                      [disabled]="!newCommentContent.trim()"
                      class="btn-primary py-3.5 px-10 text-xs shadow-2xl shadow-blue-500/40 disabled:opacity-30 disabled:shadow-none">
                {{ 'comments.submit' | translate }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="!isLoggedIn()" class="p-12 rounded-[2.5rem] bg-slate-50 dark:bg-surface-800/50 border-2 border-dashed border-slate-200 dark:border-slate-800 text-center mb-16 group hover:border-blue-200 dark:hover:border-blue-800/50 transition-colors">
        <div class="w-16 h-16 bg-white dark:bg-surface-900 rounded-3xl shadow-lg flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
          <i class="pi pi-lock text-slate-300 text-xl"></i>
        </div>
        <p class="text-slate-500 font-bold mb-6 tracking-tight">{{ 'comments.login_to_post' | translate }}</p>
        <button class="btn-primary px-10 py-3 text-xs" routerLink="/auth/login">{{ 'auth.login.title' | translate }}</button>
      </div>

      <!-- Comments List -->
      <div class="space-y-4">
        <app-comment-item *ngFor="let comment of comments()" 
                          [comment]="comment" 
                          [depth]="0"
                          (replyCreated)="onReplyCreated($event)"
                          (commentDeleted)="onCommentDeleted($event)"></app-comment-item>
        
        <div *ngIf="comments().length === 0" class="text-center py-32">
          <div class="w-20 h-20 bg-slate-50 dark:bg-surface-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <i class="pi pi-comments text-slate-200 text-2xl"></i>
          </div>
          <p class="text-slate-400 font-black uppercase tracking-widest text-[10px]">{{ 'comments.none' | translate }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .btn-primary {
      @apply bg-blue-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg;
    }
  `]
})
export class CommentSectionComponent implements OnInit {
  @Input() targetType!: 'NEWS' | 'OPINION' | 'PROMISE' | 'POLITICIAN' | 'PARTY';
  @Input() targetId!: string;

  private commentService = inject(CommentService);
  private authService = inject(AuthService);

  comments = signal<PolitikaiComment[]>([]);
  newCommentContent = '';

  ngOnInit() {
    this.loadComments();
  }

  isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  loadComments() {
    this.commentService.getComments(this.targetType, this.targetId).subscribe((comments: PolitikaiComment[]) => {
      this.comments.set(comments);
    });
  }

  submitComment() {
    if (!this.newCommentContent.trim()) return;

    this.commentService.createComment({
      target_type: this.targetType,
      target_id: this.targetId,
      content: this.newCommentContent
    }).subscribe((comment: PolitikaiComment) => {
      this.comments.update(prev => [comment, ...prev]);
      this.newCommentContent = '';
    });
  }

  onReplyCreated(reply: PolitikaiComment) {
    // Refresh tree if needed or local update
  }

  onCommentDeleted(commentId: any) {
    const id = typeof commentId === 'string' ? commentId : (commentId as any)?.id;
    if (!id) return;

    // Remove from top level
    this.comments.update(prev => prev.filter(c => c.id !== id));
    
    // Also search and remove from nested replies (recursive)
    this.comments.update(prev => this.removeRecursive(prev, id));
  }

  private removeRecursive(comments: PolitikaiComment[], id: string): PolitikaiComment[] {
    return comments.map(c => {
      if (c.replies?.length) {
        c.replies = this.removeRecursive(c.replies.filter(r => r.id !== id), id);
      }
      return c;
    });
  }
}
