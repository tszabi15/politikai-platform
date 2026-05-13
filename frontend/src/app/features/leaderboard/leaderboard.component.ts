import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LeaderboardService } from './leaderboard.service';
import { Politician } from '../politicians/politician.service';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';

@Component({
   selector: 'app-leaderboard',
   standalone: true,
   imports: [CommonModule, TranslateModule, RouterLink],
   template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Header Section -->
      <div class="relative mb-16 text-center">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 text-[10px] font-black uppercase tracking-widest mb-6">
           <i class="pi pi-trophy text-xs"></i> Ranglisták
        </div>
        <h1 class="text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-none mb-6">
            Közéleti <span class="text-blue-600">Hitelesség</span>
        </h1>
        <p class="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">
            A legnépszerűbb, legkedveltebb és legbefolyásosabb politikai szereplők valós idejű rangsorai az Önök szavazatai alapján.
        </p>
      </div>

      <!-- Leaderboard Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Most Popular (Main Leaderboard) -->
        <div class="lg:col-span-1 space-y-6">
           <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                 <i class="pi pi-star-fill text-yellow-500"></i> Legnépszerűbbek
              </h2>
           </div>
           
           <div class="space-y-4">
              <div *ngFor="let pol of mostPopular(); let i = index" 
                   class="group card-premium p-4 flex items-center gap-4 hover:border-blue-500/50 transition-all cursor-pointer"
                   [routerLink]="['/politicians', pol.slug]">
                 <div class="text-2xl font-black text-slate-200 dark:text-surface-800 w-8 tabular-nums">{{ i + 1 }}.</div>
                 <div class="h-12 w-12 rounded-xl overflow-hidden border-2 border-white dark:border-surface-800 shadow-md">
                    <img *ngIf="pol.photo_url" [src]="pol.photo_url" class="h-full w-full object-cover">
                    <div *ngIf="!pol.photo_url" class="h-full w-full bg-slate-100 dark:bg-surface-800 flex items-center justify-center font-black">
                       {{ pol.name.charAt(0) }}
                    </div>
                 </div>
                 <div class="flex-1">
                    <div class="text-sm font-black text-slate-900 dark:text-white leading-tight mb-0.5 group-hover:text-blue-600 transition-colors">{{ pol.name }}</div>
                    <div class="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{{ pol.party?.abbreviation || ('politicians.list.independent' | translate) }}</div>
                 </div>
                 <div class="text-right">
                    <div class="text-sm font-black text-blue-600">{{ pol.popularity_score | number:'1.1-1' }}%</div>
                 </div>
              </div>
           </div>
        </div>

        <!-- Most Liked -->
        <div class="lg:col-span-1 space-y-6">
           <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                 <i class="pi pi-thumbs-up-fill text-green-500"></i> Legkedveltebbek
              </h2>
           </div>
           
           <div class="space-y-4">
              <div *ngFor="let pol of mostLiked(); let i = index" 
                   class="group card-premium p-4 flex items-center gap-4 hover:border-green-500/50 transition-all cursor-pointer"
                   [routerLink]="['/politicians', pol.slug]">
                 <div class="text-2xl font-black text-slate-200 dark:text-surface-800 w-8 tabular-nums">{{ i + 1 }}.</div>
                 <div class="h-12 w-12 rounded-xl overflow-hidden border-2 border-white dark:border-surface-800 shadow-md">
                    <img *ngIf="pol.photo_url" [src]="pol.photo_url" class="h-full w-full object-cover">
                 </div>
                 <div class="flex-1">
                    <div class="text-sm font-black text-slate-900 dark:text-white leading-tight mb-0.5 group-hover:text-green-600 transition-colors">{{ pol.name }}</div>
                    <div class="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{{ pol.like_count | number }} Kedvelés</div>
                 </div>
              </div>
           </div>
        </div>

        <!-- Most Followed -->
        <div class="lg:col-span-1 space-y-6">
           <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                 <i class="pi pi-users text-blue-500"></i> Legtöbb követő
              </h2>
           </div>
           
           <div class="space-y-4">
              <div *ngFor="let pol of mostFollowed(); let i = index" 
                   class="group card-premium p-4 flex items-center gap-4 hover:border-blue-500/50 transition-all cursor-pointer"
                   [routerLink]="['/politicians', pol.slug]">
                 <div class="text-2xl font-black text-slate-200 dark:text-surface-800 w-8 tabular-nums">{{ i + 1 }}.</div>
                 <div class="h-12 w-12 rounded-xl overflow-hidden border-2 border-white dark:border-surface-800 shadow-md">
                    <img *ngIf="pol.photo_url" [src]="pol.photo_url" class="h-full w-full object-cover">
                 </div>
                 <div class="flex-1">
                    <div class="text-sm font-black text-slate-900 dark:text-white leading-tight mb-0.5 group-hover:text-blue-600 transition-colors">{{ pol.name }}</div>
                    <div class="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{{ pol.follower_count | number }} Követő</div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  `
})
export class LeaderboardComponent implements OnInit {
   private service = inject(LeaderboardService);

   mostPopular = signal<Politician[]>([]);
   mostLiked = signal<Politician[]>([]);
   mostFollowed = signal<Politician[]>([]);

   ngOnInit() {
      this.service.getMostPopular(10).subscribe((data: Politician[]) => this.mostPopular.set(data));
      this.service.getMostLiked(10).subscribe((data: Politician[]) => this.mostLiked.set(data));
      this.service.getMostFollowed(10).subscribe((data: Politician[]) => this.mostFollowed.set(data));
   }
}
