import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { NewsService, NewsArticle } from '../../../core/services/news.service';
import { OpinionService, PolitikaiPost } from '../../../core/services/opinion.service';

@Component({
    selector: 'app-admin-content-manager',
    standalone: true,
    imports: [CommonModule, TranslateModule, TableModule, ToastModule, ConfirmDialogModule],
    template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-7xl mx-auto px-4 py-8 space-y-12">
      <!-- News Management -->
      <div class="bg-white dark:bg-surface-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8">
        <div class="flex justify-between items-center mb-8">
          <div>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {{ 'admin.content.news' | translate }}
            </h2>
            <p class="text-slate-500 text-sm">Hírek közzététele és törlése.</p>
          </div>
        </div>

        <p-table [value]="newsItems()" [tableStyle]="{ 'min-width': '50rem' }" styleClass="p-datatable-sm">
          <ng-template pTemplate="header">
            <tr>
              <th class="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-left">Cím</th>
              <th class="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Dátum</th>
              <th class="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Műveletek</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-article>
            <tr class="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-surface-800/50 transition-colors">
              <td class="py-4 px-6 font-bold text-slate-900 dark:text-white">{{ article.title_hu }}</td>
              <td class="py-4 px-6 text-sm text-slate-500">{{ article.created_at | date:'yyyy.MM.dd.' }}</td>
              <td class="py-4 px-6 text-right">
                <button (click)="$event.stopPropagation(); deleteNews(article.id, article.title_hu)" class="text-hungary-red hover:underline text-xs font-black uppercase tracking-widest">Törlés</button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Opinion Management -->
      <div class="bg-white dark:bg-surface-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8">
        <div class="flex justify-between items-center mb-8">
          <div>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {{ 'admin.content.opinions' | translate }}
            </h2>
            <p class="text-slate-500 text-sm">Felhasználói vélemények kezelése és moderálása.</p>
          </div>
        </div>

        <p-table [value]="opinions()" [tableStyle]="{ 'min-width': '50rem' }" styleClass="p-datatable-sm">
          <ng-template pTemplate="header">
            <tr>
              <th class="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-left">Tartalom</th>
              <th class="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Kedvelések</th>
              <th class="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Műveletek</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-opinion>
            <tr class="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-surface-800/50 transition-colors" [class.opacity-50]="opinion.is_deleted">
              <td class="py-4 px-6">
                <div class="font-bold text-slate-900 dark:text-white">{{ opinion.title }}</div>
                <div class="text-xs text-slate-500 truncate max-w-md">{{ opinion.content }}</div>
              </td>
              <td class="py-4 px-6 text-center font-black text-blue-600">{{ opinion.likes }}</td>
              <td class="py-4 px-6 text-right">
                <button *ngIf="!opinion.is_deleted" (click)="$event.stopPropagation(); deleteOpinion(opinion.id, opinion.title)" class="text-hungary-red hover:underline text-xs font-black uppercase tracking-widest">Törlés</button>
                <span *ngIf="opinion.is_deleted" class="text-slate-400 text-xs font-bold italic">Törölve</span>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>
    `
})
export class AdminContentManagerComponent implements OnInit {
    private newsService = inject(NewsService);
    private opinionService = inject(OpinionService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);

    newsItems = signal<NewsArticle[]>([]);
    opinions = signal<PolitikaiPost[]>([]);

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.newsService.getNewsArticles(0, 100).subscribe(res => this.newsItems.set(res));
        this.opinionService.getPosts(0, 100).subscribe((res: PolitikaiPost[]) => this.opinions.set(res));
    }

    deleteNews(id: string, title: string) {
        console.log('News delete requested for:', id);
        this.confirmationService.confirm({
          message: `Biztosan törölni szeretné ezt a hírt: "${title}"?`,
          header: 'Hír Törlése',
          icon: 'pi pi-trash',
          acceptButtonStyleClass: 'p-button-danger',
          acceptLabel: 'Törlés',
          rejectLabel: 'Mégse',
          accept: () => {
            this.newsService.deleteNewsArticle(id).subscribe({
                next: () => {
                   this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: 'Hír törölve.' });
                   this.loadData();
                },
                error: (err) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba a törlés során: ' + err.error?.detail })
            });
          }
        });
    }

    deleteOpinion(id: string, title: string) {
        console.log('Opinion delete requested for:', id);
        this.confirmationService.confirm({
          message: `Biztosan törölni szeretné ezt a véleményt: "${title}"?`,
          header: 'Vélemény Törlése',
          icon: 'pi pi-trash',
          acceptButtonStyleClass: 'p-button-danger',
          acceptLabel: 'Törlés',
          rejectLabel: 'Mégse',
          accept: () => {
            this.opinionService.deletePost(id).subscribe({
                next: () => {
                   this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: 'Vélemény törölve.' });
                   this.loadData();
                },
                error: (err: any) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba a törlés során: ' + err.error?.detail })
            });
          }
        });
    }
}
