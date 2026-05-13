import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { OpinionService, PolitikaiPost, PostCreate } from '../../../core/services/opinion.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CommentSectionComponent } from '../../../shared/components/comment-section/comment-section.component';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

@Component({
   selector: 'app-opinions-list',
   standalone: true,
   imports: [CommonModule, TranslateModule, FormsModule, CommentSectionComponent, ConfirmDialogModule, ToastModule],
   providers: [ConfirmationService, MessageService],
   template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="mb-12 flex justify-between items-end">
        <div>
          <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
            {{ 'posts.title' | translate }}
          </h1>
          <p class="text-slate-500 dark:text-slate-400">
            {{ 'posts.subtitle' | translate }}
          </p>
        </div>
        <button *ngIf="isLoggedIn() && !showForm()" 
                (click)="showForm.set(true)"
                class="btn-primary py-3 px-6 shadow-blue-500/20">
           <i class="pi pi-plus-circle mr-2"></i> {{ 'posts.new' | translate }}
        </button>
      </div>

      <!-- New Opinion Form -->
      <div *ngIf="showForm()" class="card-premium p-8 mb-12 animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6">{{ 'posts.new_title' | translate }}</h2>
          <div class="space-y-4">
              <input [(ngModel)]="newPost.title" 
                         placeholder="Cím (pl. Miért fontos az átláthatóság?)" 
                         class="w-full bg-slate-50 dark:bg-surface-900 border-none rounded-xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 font-bold">
              
              <textarea [(ngModel)]="newPost.content" 
                         placeholder="Fejtse ki bővebben..." 
                         class="w-full bg-slate-50 dark:bg-surface-900 border-none rounded-xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 h-32 font-medium"></textarea>
              
              <div class="flex justify-end gap-4">
                  <button (click)="showForm.set(false)" class="px-6 py-2 text-sm font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest">{{ 'comments.cancel' | translate }}</button>
                  <button (click)="createPost()" 
                          [disabled]="!newPost.title || !newPost.content"
                          class="btn-primary py-2 px-8">{{ 'posts.share' | translate }}</button>
              </div>
          </div>
      </div>

      <div *ngIf="loading()" class="space-y-6">
        <div *ngFor="let i of [1,2]" class="card-premium p-8 h-64 animate-pulse bg-slate-100/50 dark:bg-surface-800/50"></div>
      </div>

      <div *ngIf="!loading()" class="space-y-6">
        <div *ngFor="let item of posts()" class="card-premium p-8 group">
           <div class="flex gap-4 mb-6">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-surface-800 dark:to-surface-900 flex items-center justify-center font-black text-blue-600 border border-slate-200 dark:border-slate-700">
                 {{ getInitials(item) }}
              </div>
              <div class="flex flex-col justify-center">
                 <span class="font-black text-slate-900 dark:text-white tracking-tight">{{ getDisplayName(item) }}</span>
                 <span class="text-[10px] text-slate-400 font-black uppercase tracking-widest">{{ item.created_at | date:'yyyy.MM.dd HH:mm' }}</span>
              </div>

              <!-- Delete Post Button -->
              <div *ngIf="isLoggedIn() && canDelete(item)" class="ml-auto">
                <button (click)="onDeletePost(item)" 
                        class="flex items-center gap-2 text-slate-400 hover:text-hungary-red transition-all font-black text-[10px] uppercase tracking-widest border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10">
                  <i class="pi pi-trash"></i>
                  {{ 'opinions.delete' | translate }}
                </button>
              </div>
           </div>
           
           <h3 class="text-2xl font-black text-slate-900 dark:text-white mb-4 leading-tight tracking-tight">
              {{ item.title }}
           </h3>
           
           <p class="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed font-medium">
              {{ item.content }}
           </p>
           
           <div class="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
              <div class="flex items-center gap-6">
                <!-- LIKE -->
                <button (click)="reactToPost(item, 'LIKE')" 
                        [class.text-blue-600]="item.user_reaction === 'LIKE'"
                        class="flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors font-black text-[10px] uppercase tracking-widest group/btn">
                   <div class="w-8 h-8 rounded-full bg-slate-50 dark:bg-surface-800 flex items-center justify-center group-hover/btn:bg-blue-50 transition-colors">
                      <i class="pi pi-thumbs-up text-sm" [class.pi-thumbs-up-fill]="item.user_reaction === 'LIKE'"></i>
                   </div>
                   {{ item.likes }}
                </button>

                <!-- DISLIKE -->
                <button (click)="reactToPost(item, 'DISLIKE')" 
                        [class.text-hungary-red]="item.user_reaction === 'DISLIKE'"
                        class="flex items-center gap-2 text-slate-400 hover:text-hungary-red transition-colors font-black text-[10px] uppercase tracking-widest group/btn">
                   <div class="w-8 h-8 rounded-full bg-slate-50 dark:bg-surface-800 flex items-center justify-center group-hover/btn:bg-red-50 transition-colors">
                      <i class="pi pi-thumbs-down text-sm" [class.pi-thumbs-down-fill]="item.user_reaction === 'DISLIKE'"></i>
                   </div>
                   {{ item.dislikes }}
                </button>
              </div>

              <button (click)="toggleComments(item)" 
                      [class.text-blue-600]="activeCommentId() === item.id"
                      class="flex items-center gap-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors font-black text-[10px] uppercase tracking-widest">
                 <i class="pi pi-comments text-sm"></i> 
                 {{ (activeCommentId() === item.id ? 'comments.cancel' : 'posts.comments') | translate }}
              </button>
           </div>

           <!-- Collapsible Comment Section -->
           <div *ngIf="activeCommentId() === item.id" class="mt-8 animate-in fade-in slide-in-from-top-4 duration-500">
              <app-comment-section [targetType]="'OPINION'" [targetId]="item.id"></app-comment-section>
           </div>
        </div>

        <div *ngIf="posts().length === 0" class="py-24 text-center">
             <div class="w-16 h-16 bg-slate-50 dark:bg-surface-800/50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <i class="pi pi-inbox text-slate-200 text-xl"></i>
             </div>
             <p class="text-slate-400 font-black uppercase tracking-widest text-xs">{{ 'posts.empty' | translate }}</p>
        </div>
      </div>
    </div>
  `,
   styles: [`
    .btn-primary {
      @apply bg-blue-600 text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/20;
    }
  `]
})
export class PostsListComponent implements OnInit {
   private postService = inject(OpinionService);
   private authService = inject(AuthService);
   private confirmationService = inject(ConfirmationService);
   private messageService = inject(MessageService);
   translate = inject(TranslateService);

   posts = signal<PolitikaiPost[]>([]);
   loading = signal<boolean>(true);
   isLoggedIn = this.authService.isLoggedIn;
   showForm = signal<boolean>(false);
   activeCommentId = signal<string | null>(null);

   newPost: PostCreate = {
      title: '',
      content: ''
   };

   ngOnInit() {
      this.loadPosts();
   }

   loadPosts() {
      this.loading.set(true);
      this.postService.getPosts().subscribe({
         next: (data: PolitikaiPost[]) => {
            this.posts.set(data);
            this.loading.set(false);
         },
         error: () => this.loading.set(false)
      });
   }

   createPost() {
      this.postService.createPost(this.newPost).subscribe({
         next: () => {
            this.newPost = { title: '', content: '' };
            this.showForm.set(false);
            this.loadPosts();
         }
      });
   }

   reactToPost(post: PolitikaiPost, type: 'LIKE' | 'DISLIKE') {
      if (!this.isLoggedIn()) return;

      const oldReaction = post.user_reaction;

      // Optimistic update
      if (oldReaction === type) {
         post.user_reaction = null;
         if (type === 'LIKE') post.likes--;
         else post.dislikes--;
      } else {
         if (oldReaction === 'LIKE') post.likes--;
         if (oldReaction === 'DISLIKE') post.dislikes--;

         post.user_reaction = type;
         if (type === 'LIKE') post.likes++;
         else post.dislikes++;
      }

      this.postService.reactToPost(post.id, type).subscribe({
         error: () => {
            // Rollback (simplified)
            this.loadPosts();
         }
      });
   }

   toggleComments(post: PolitikaiPost) {
      if (this.activeCommentId() === post.id) {
         this.activeCommentId.set(null);
      } else {
         this.activeCommentId.set(post.id);
      }
   }

   canDelete(post: PolitikaiPost): boolean {
       const user = this.authService.currentUser();
       if (!user) return false;
       return user.role === 'ADMIN' || user.role === 'MODERATOR' || user.id === post.user_id;
   }

   onDeletePost(post: PolitikaiPost) {
       this.confirmationService.confirm({
           message: this.translate.instant('opinions.delete_confirm'),
           header: this.translate.instant('opinions.delete'),
           icon: 'pi pi-exclamation-triangle',
           acceptButtonStyleClass: 'p-button-danger p-button-text',
           rejectButtonStyleClass: 'p-button-text',
           accept: () => {
               this.postService.deletePost(post.id).subscribe({
                   next: () => {
                       this.messageService.add({ severity: 'success', summary: 'Success', detail: this.translate.instant('opinions.delete_success') });
                       this.posts.update(prev => prev.filter(p => p.id !== post.id));
                   },
                   error: (err) => {
                       this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.detail || 'Failed to delete post' });
                   }
               });
           }
       });
   }

    getDisplayName(post: PolitikaiPost): string {
        if (post.author_first_name || post.author_last_name) {
            return `${post.author_last_name || ''} ${post.author_first_name || ''}`.trim();
        }
        return post.username || 'Felhasználó';
    }

    getInitials(post: PolitikaiPost): string {
        if (post.author_last_name && post.author_first_name) {
            return (post.author_last_name[0] + post.author_first_name[0]).toUpperCase();
        }
        return (post.username || 'U').substring(0, 2).toUpperCase();
    }
}
