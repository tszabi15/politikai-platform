import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PartyService, Party } from '../party.service';
import { Politician } from '../../politicians/politician.service';
import { switchMap, tap } from 'rxjs';
import { CommentSectionComponent } from '../../../shared/components/comment-section/comment-section.component';

@Component({
    selector: 'app-party-details',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule, CommentSectionComponent],
    template: `
    <div class="max-w-7xl mx-auto px-6 py-12">
      <!-- Loading State -->
      <div *ngIf="loading()" class="flex justify-center py-20">
        <i class="pi pi-spin pi-spinner text-4xl text-blue-600"></i>
      </div>

      <!-- Error State -->
      <div *ngIf="error()" class="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 mb-8 flex items-center gap-4 animate-in fade-in zoom-in duration-300">
        <i class="pi pi-exclamation-circle text-xl"></i>
        <span>{{ error() }}</span>
      </div>

      <div *ngIf="party()" class="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <!-- Party Header -->
        <header class="bg-white dark:bg-surface-900 rounded-[2.5rem] p-8 md:p-12 border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none mb-12">
          <div class="flex flex-col md:flex-row gap-8 md:items-center">
            <div class="w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden bg-slate-50 dark:bg-surface-800 border-4 border-white dark:border-surface-700 shadow-lg shrink-0">
              <img *ngIf="party()?.logo_url" [src]="party()?.logo_url" [alt]="party()?.name_hu" class="w-full h-full object-contain p-2">
              <div *ngIf="!party()?.logo_url" class="w-full h-full flex items-center justify-center bg-slate-200 dark:bg-slate-700">
                <i class="pi pi-image text-3xl text-slate-400"></i>
              </div>
            </div>

            <div class="flex-1">
              <div class="flex flex-wrap items-center gap-3 mb-4">
                <span class="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"
                      [style.backgroundColor]="party()?.color_hex + '20'"
                      [style.color]="party()?.color_hex">
                  {{ party()?.abbreviation }}
                </span>
                <span *ngIf="party()?.founded_year" class="text-slate-400 text-sm font-medium">
                  {{ 'parties.founded' | translate }}: {{ party()?.founded_year }}
                </span>
              </div>
              
              <h1 class="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">
                {{ translate.currentLang === 'hu' ? party()?.name_hu : party()?.name_en }}
              </h1>

              <p class="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                {{ translate.currentLang === 'hu' ? party()?.description_hu : party()?.description_en }}
              </p>

              <div *ngIf="party()?.website_url" class="mt-8">
                <a [href]="party()?.website_url" target="_blank" class="inline-flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all">
                  {{ 'parties.visit_website' | translate }}
                  <i class="pi pi-external-link"></i>
                </a>
              </div>
            </div>
          </div>
        </header>

        <!-- Members Grid -->
        <section>
          <div class="flex items-center justify-between mb-8 px-2">
            <h2 class="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {{ 'parties.members' | translate }}
              <span class="text-slate-400 ml-2 font-medium">{{ politicians().length }}</span>
            </h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div *ngFor="let pol of politicians()" 
                 [routerLink]="['/politicians', pol.slug]"
                 class="group bg-white dark:bg-surface-900 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer">
              
              <div class="flex items-center gap-6">
                <div class="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 dark:bg-surface-800 shrink-0">
                  <img *ngIf="pol.photo_url" [src]="pol.photo_url" [alt]="pol.name" class="w-full h-full object-cover">
                  <div *ngIf="!pol.photo_url" class="w-full h-full flex items-center justify-center">
                    <i class="pi pi-user text-2xl text-slate-300"></i>
                  </div>
                </div>
                
                <div>
                  <h3 class="font-black text-slate-900 dark:text-white text-lg group-hover:text-blue-600 transition-colors">
                    {{ pol.name }}
                  </h3>
                  <p class="text-slate-400 text-sm font-medium">
                    {{ pol.follower_count | number }} followers
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="!loading() && politicians().length === 0" class="text-center py-20 bg-slate-50 dark:bg-surface-800/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <p class="text-slate-400 font-medium">{{ 'parties.no_members' | translate }}</p>
          </div>
        </section>

        <!-- Comments Section -->
        <section class="mt-20 border-t border-slate-100 dark:border-slate-800 pt-16">
          <app-comment-section targetType="PARTY" [targetId]="party()!.id"></app-comment-section>
        </section>
      </div>
    </div>
  `,
    styles: [`
    :host { display: block; }
  `]
})
export class PartyDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private partyService = inject(PartyService);
    public translate = inject(TranslateService);

    party = signal<Party | null>(null);
    politicians = signal<Politician[]>([]);
    loading = signal(true);
    error = signal<string | null>(null);

    ngOnInit() {
        this.route.paramMap.pipe(
            tap(() => {
                this.loading.set(true);
                this.error.set(null);
            }),
            switchMap(params => {
                const slug = params.get('slug')!;
                return this.partyService.getPartyBySlug(slug, this.translate.currentLang);
            }),
            switchMap(party => {
                this.party.set(party);
                return this.partyService.getPartyPoliticians(party.id);
            })
        ).subscribe({
            next: (res) => {
                this.politicians.set(res.data);
                this.loading.set(false);
            },
            error: (err) => {
                console.error(err);
                this.error.set('Failed to load party details');
                this.loading.set(false);
            }
        });
    }
}
