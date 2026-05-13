import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NewsService, NewsArticle } from '../../../core/services/news.service';

@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="mb-12 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
        <div>
          <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
            Legfrissebb <span class="text-hungary-red">Hírek</span>
          </h1>
          <p class="text-slate-500 dark:text-slate-400 max-w-2xl">
            Hiteles tájékoztatás a magyar közélet legfontosabb eseményeiről, elemzésekkel és háttérinformációkkal.
          </p>
        </div>
        
        <div class="relative w-full md:w-72">
            <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input type="text"
                [value]="searchQuery()"
                (input)="onSearch($event)"
                class="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-surface-800 border border-slate-200 dark:border-surface-700 focus:bg-white dark:focus:bg-surface-700 focus:ring-2 focus:ring-hungary-red rounded-xl transition-all text-sm outline-none"
                placeholder="Keresés hírekben...">
        </div>
      </div>

      <!-- Loading Skeleton -->
      <div *ngIf="loading()" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div *ngFor="let i of [1,2,3]" class="card-premium h-[450px] animate-pulse">
           <div class="h-48 bg-slate-100 dark:bg-surface-800"></div>
           <div class="p-6 space-y-4">
              <div class="h-4 w-1/4 bg-slate-100 dark:bg-surface-800 rounded"></div>
              <div class="h-8 w-full bg-slate-100 dark:bg-surface-800 rounded"></div>
              <div class="h-24 w-full bg-slate-100 dark:bg-surface-800 rounded"></div>
           </div>
        </div>
      </div>

      <div *ngIf="!loading()" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div *ngFor="let item of newsArticles()" class="group card-premium overflow-hidden flex flex-col">
          <div class="h-48 bg-slate-100 dark:bg-surface-800 relative overflow-hidden">
             <!-- Placeholder or generated image could go here -->
             <div class="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-hungary-red/10 group-hover:scale-110 transition-transform duration-500"></div>
             <div class="absolute top-4 left-4">
                <span class="px-3 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20">
                  {{ item.type }}
                </span>
             </div>
          </div>
          <div class="p-6 flex-1 flex flex-col">
            <div class="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
               <span>{{ item.created_at | date:'yyyy.MM.dd' }}</span>
               <span>•</span>
               <span>{{ item.views }} megtekintés</span>
            </div>
            <h3 class="text-xl font-black text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 transition-colors leading-snug">
               {{ translate.currentLang === 'hu' ? item.title_hu : item.title_en }}
            </h3>
            <p class="text-slate-500 dark:text-slate-400 text-sm line-clamp-3 mb-6">
               {{ translate.currentLang === 'hu' ? item.content_hu : item.content_en }}
            </p>
            <div class="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-4">
               <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-slate-100 dark:bg-surface-800 flex items-center justify-center font-black text-slate-400 text-[10px]">
                    {{ (item.author_last_name?.[0] || '') + (item.author_first_name?.[0] || '') || (item.username?.[0] || 'A') }}
                  </div>
                  <div class="flex flex-col">
                    <span class="text-xs font-black text-slate-700 dark:text-slate-300">
                      {{ item.author_last_name ? item.author_last_name + ' ' + item.author_first_name : item.username }}
                    </span>
                    <span class="text-[9px] font-medium text-slate-400">&#64;{{ item.username }}</span>
                  </div>
               </div>
               <a [routerLink]="['/news', item.id]" class="text-blue-600 dark:text-blue-400 font-bold text-sm flex items-center gap-2 group/btn cursor-pointer">
                 {{ 'news.list.readMore' | translate }} <i class="pi pi-arrow-right text-xs group-hover/btn:translate-x-1 transition-transform"></i>
               </a>
            </div>
          </div>
        </div>

        <div *ngIf="newsArticles().length === 0" class="col-span-full py-24 text-center">
             <i class="pi pi-info-circle text-4xl text-slate-300 mb-4"></i>
             <p class="text-slate-500">{{ 'news.list.empty' | translate }}</p>
        </div>
      </div>
    </div>
  `
})
export class NewsListComponent implements OnInit {
  private newsService = inject(NewsService);
  translate = inject(TranslateService);

  newsArticles = signal<NewsArticle[]>([]);
  loading = signal<boolean>(true);
  searchQuery = signal<string>('');
  private searchTimeout: any;

  ngOnInit() {
    this.loadNews();
  }

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);

    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.loadNews();
    }, 500);
  }

  loadNews() {
    this.loading.set(true);
    this.newsService.getNewsArticles(0, 20, this.searchQuery()).subscribe({
      next: (data) => {
        this.newsArticles.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
