import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NewsService, NewsArticle } from '../../../core/services/news.service';
import { AuthService } from '../../../core/auth/auth.service';
import { CommentSectionComponent } from '../../../shared/components/comment-section/comment-section.component';

@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink, CommentSectionComponent],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-12">
      <div *ngIf="loading()" class="animate-pulse">
        <div class="h-8 w-3/4 bg-slate-100 dark:bg-surface-800 rounded mb-8"></div>
        <div class="h-[400px] bg-slate-100 dark:bg-surface-800 rounded mb-8"></div>
        <div class="space-y-4">
          <div class="h-4 w-full bg-slate-100 dark:bg-surface-800 rounded"></div>
          <div class="h-4 w-full bg-slate-100 dark:bg-surface-800 rounded"></div>
          <div class="h-4 w-2/3 bg-slate-100 dark:bg-surface-800 rounded"></div>
        </div>
      </div>

      <div *ngIf="!loading() && article()" class="space-y-8">
        <nav class="flex mb-8" aria-label="Breadcrumb">
           <a routerLink="/news" class="text-sm font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
             <i class="pi pi-arrow-left"></i> {{ 'news.detail.back' | translate }}
           </a>
        </nav>

        <header class="space-y-6">
          <div class="flex items-center gap-3 text-xs font-black text-slate-400 uppercase tracking-widest">
            <span>{{ article()?.type }}</span>
            <span>•</span>
            <span>{{ article()?.created_at | date:'yyyy.MM.dd' }}</span>
          </div>
          <h1 class="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {{ translate.currentLang === 'hu' ? article()?.title_hu : article()?.title_en }}
          </h1>
          
          <div class="flex items-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div class="w-10 h-10 rounded-full bg-slate-100 dark:bg-surface-800 flex items-center justify-center font-black text-slate-400 text-xs">
              {{ (article()?.author_last_name?.[0] || '') + (article()?.author_first_name?.[0] || '') || (article()?.username?.[0] || 'A') }}
            </div>
            <div class="flex flex-col">
              <span class="text-sm font-black text-slate-700 dark:text-slate-300">
                {{ article()?.author_last_name ? article()?.author_last_name + ' ' + article()?.author_first_name : article()?.username }}
              </span>
              <span class="text-[10px] font-medium text-slate-400">&#64;{{ article()?.username }}</span>
            </div>
          </div>
        </header>

        <div class="card-premium p-1 overflow-hidden">
           <div class="aspect-video bg-gradient-to-br from-blue-600/10 to-hungary-red/10 rounded-xl"></div>
        </div>

        <article class="prose prose-slate dark:prose-invert max-w-none">
          <p class="text-lg text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {{ translate.currentLang === 'hu' ? article()?.content_hu : article()?.content_en }}
          </p>
        </article>

        <!-- Comments Section -->
        <app-comment-section 
          *ngIf="article()"
          [targetType]="'NEWS'" 
          [targetId]="article()!.id">
        </app-comment-section>
      </div>
    </div>
  `,
  styles: [`
    .btn-primary {
      @apply bg-blue-600 text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg;
    }
  `]
})
export class NewsDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private newsService = inject(NewsService);
  private authService = inject(AuthService);
  translate = inject(TranslateService);

  article = signal<NewsArticle | null>(null);
  loading = signal<boolean>(true);

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.loadArticle(params['id']);
      }
    });
  }

  loadArticle(id: string) {
    this.loading.set(true);
    this.newsService.getNewsArticle(id).subscribe({
      next: (data) => {
        this.article.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
