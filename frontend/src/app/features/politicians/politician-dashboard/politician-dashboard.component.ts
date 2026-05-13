import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PoliticianService, Politician } from '../politician.service';
import { PromiseService, Promise } from '../promise.service';
import { AuthService } from '../../../core/auth/auth.service';
import { PopularityTrendComponent, PopularitySnapshot } from '../../../shared/components/popularity-trend/popularity-trend.component';

@Component({
    selector: 'app-politician-dashboard',
    standalone: true,
    imports: [CommonModule, TranslateModule, PopularityTrendComponent],
    template: `
    <div class="max-w-7xl mx-auto px-4 py-12">
      <div *ngIf="loading()" class="animate-pulse space-y-8">
        <div class="h-12 w-1/3 bg-slate-200 dark:bg-surface-800 rounded-2xl"></div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="h-32 bg-slate-200 dark:bg-surface-800 rounded-2xl"></div>
          <div class="h-32 bg-slate-200 dark:bg-surface-800 rounded-2xl"></div>
          <div class="h-32 bg-slate-200 dark:bg-surface-800 rounded-2xl"></div>
        </div>
      </div>

      <div *ngIf="!loading() && politician()" class="space-y-12">
        <header class="flex justify-between items-end">
          <div>
            <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
              Üdvözöljük, <span class="text-blue-600">{{ politician()?.name }}</span>!
            </h1>
            <p class="text-slate-500 dark:text-slate-400">
              Itt követheti nyomon saját teljesítményét és közösségi visszajelzéseit.
            </p>
          </div>
          <div class="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-xl">
             <i class="pi pi-verified text-blue-600"></i>
             <span class="text-xs font-black text-blue-600 uppercase tracking-widest">Hitelesített Profil</span>
          </div>
        </header>

        <!-- Stats Overview -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="card-premium p-6 flex flex-col items-center justify-center text-center">
             <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Népszerűség</span>
             <span class="text-3xl font-black text-slate-900 dark:text-white">{{ politician()?.popularity_score | number:'1.1-1' }}</span>
          </div>
          <div class="card-premium p-6 flex flex-col items-center justify-center text-center">
             <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Követők</span>
             <span class="text-3xl font-black text-slate-900 dark:text-white">{{ politician()?.follower_count | number }}</span>
          </div>
          <div class="card-premium p-6 flex flex-col items-center justify-center text-center">
             <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Kedvelések</span>
             <span class="text-3xl font-black text-hungary-green">{{ politician()?.like_count | number }}</span>
          </div>
          <div class="card-premium p-6 flex flex-col items-center justify-center text-center">
             <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nem kedvelések</span>
             <span class="text-3xl font-black text-hungary-red">{{ politician()?.dislike_count | number }}</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <!-- Trend Graph -->
           <div class="lg:col-span-2 card-premium p-8">
              <h2 class="text-xl font-black text-slate-900 dark:text-white mb-8">Népszerűségi Trend</h2>
              <app-popularity-trend [history]="snapshots()"></app-popularity-trend>
           </div>

           <!-- Promise Summary -->
           <div class="card-premium p-8">
              <h2 class="text-xl font-black text-slate-900 dark:text-white mb-8">Ígéretek állapota</h2>
              <div class="space-y-6">
                 <div class="flex justify-between items-center">
                   <span class="text-sm font-bold text-slate-500">Összes ígéret</span>
                   <span class="font-black text-slate-900 dark:text-white">{{ promises().length }}</span>
                 </div>
                 <div class="h-2 w-full bg-slate-100 dark:bg-surface-800 rounded-full overflow-hidden flex">
                    <div [style.width.%]="getPercent('COMPLETED')" class="h-full bg-hungary-green"></div>
                    <div [style.width.%]="getPercent('FAILED')" class="h-full bg-hungary-red"></div>
                    <div [style.width.%]="getPercent('PENDING') + getPercent('ACTIVE')" class="h-full bg-blue-500"></div>
                 </div>
                 <div class="grid grid-cols-2 gap-4 text-[10px] font-black uppercase tracking-widest">
                    <div class="flex items-center gap-2">
                       <span class="w-2 h-2 rounded-full bg-hungary-green"></span>
                       <span class="text-slate-500">Teljesítve ({{ getCount('COMPLETED') }})</span>
                    </div>
                    <div class="flex items-center gap-2">
                       <span class="w-2 h-2 rounded-full bg-hungary-red"></span>
                       <span class="text-slate-500">Meghiúsult ({{ getCount('FAILED') }})</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <div *ngIf="!loading() && !politician()" class="py-24 text-center card-premium border-dashed">
         <i class="pi pi-exclamation-triangle text-4xl text-slate-300 mb-4"></i>
         <p class="text-slate-500 font-bold">Nincs hozzárendelt politikusi profil a fiókjához.</p>
         <p class="text-sm text-slate-400 mt-2">Kérjük, vegye fel a kapcsolatot az adminisztrátorral.</p>
      </div>
    </div>
  `
})
export class PoliticianDashboardComponent implements OnInit {
    private politicianService = inject(PoliticianService);
    private promiseService = inject(PromiseService);
    private authService = inject(AuthService);
    translate = inject(TranslateService);

    politician = signal<Politician | null>(null);
    snapshots = signal<PopularitySnapshot[]>([]);
    promises = signal<Promise[]>([]);
    loading = signal<boolean>(true);

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.loading.set(true);
        // In a real app, the backend should provide /v1/politicians/me 
        // or we fetch based on User.id if it's linked.
        // For now, we'll try to find a politician matching the user's verified_user_id or name.
        // Actually, GEMINI.md says: "A politician can claim their profile by requesting verification through ADMIN"
        // "ADMIN links a User account to a Politician record via Politician.verified_user_id"

        // We'll fetch all politicians and filter locally for now to find "our" profile, 
        // or assume the backend has a way to get it.
        // Better: let's use the politicianService to get by verified user ID if such endpoint existed.
        // For now, I'll simulate by fetching all and finding one.
        this.politicianService.getPoliticians(0, 100).subscribe({
            next: (res) => {
                const user = this.authService.currentUser();
                const mine = res.data.find(p => p.verified_user_id === user?.id);
                if (mine) {
                    this.politician.set(mine);
                    this.loadSubData(mine.id);
                }
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    loadSubData(id: string) {
        this.politicianService.getPopularityHistory(id).subscribe(res => this.snapshots.set(res.data));
        this.promiseService.getPromisesByPolitician(id).subscribe(res => this.promises.set(res.data));
    }

    getCount(status: string): number {
        return this.promises().filter(p => p.status === status).length;
    }

    getPercent(status: string): number {
        if (this.promises().length === 0) return 0;
        return (this.getCount(status) / this.promises().length) * 100;
    }
}
