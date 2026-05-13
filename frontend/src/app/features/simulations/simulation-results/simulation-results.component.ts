import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SimulationService, SimulationResults, QuestionResult, OptionResult, Simulation } from '../simulation.service';
import { ConstituencyService, Constituency } from '../constituency.service';

@Component({
  selector: 'app-simulation-results',
  standalone: true,
  imports: [CommonModule, RouterLink, DecimalPipe, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-slate-900 dark:text-white">

      <!-- Back -->
      <div class="flex items-center justify-between mb-8">
        <a routerLink="/simulations"
           class="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors text-xs font-black uppercase tracking-widest">
          <i class="pi pi-arrow-left text-xs"></i> Szimulációk
        </a>
        <div class="flex gap-2">
          <a *ngIf="sim()?.status === 'ACTIVE'" [routerLink]="['/simulations', simId]"
             class="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-600/30">
            Szavazás →
          </a>
        </div>
      </div>

      <!-- Loading -->
      <div *ngIf="loading()" class="space-y-6">
        <div class="card-premium p-8 animate-pulse">
          <div class="h-8 bg-slate-100 dark:bg-surface-800 rounded w-2/3 mb-4"></div>
          <div class="h-4 bg-slate-100 dark:bg-surface-800 rounded w-1/3"></div>
        </div>
      </div>

      <!-- Error -->
      <div *ngIf="error()" class="card-premium p-12 text-center">
        <i class="pi pi-lock text-5xl text-slate-300 mb-4"></i>
        <p class="font-black text-slate-700 dark:text-slate-300 text-lg">Az eredmények még nem elérhetők</p>
        <p class="text-slate-400 text-sm mt-1">A szimuláció lezárása után jelennek meg.</p>
      </div>

      <!-- Results content -->
      <div *ngIf="!loading() && results()" class="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">

        <!-- Header card -->
        <div class="card-premium p-8">
          <div class="flex items-start justify-between gap-4 mb-6">
            <div>
              <span class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Eredmények</span>
              <h1 class="text-3xl font-black tracking-tight leading-tight">
                {{ results()!.title_hu }}
              </h1>
            </div>
            <span class="flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest"
                  [ngClass]="{
                    'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400': results()!.status === 'ACTIVE',
                    'bg-slate-100 text-slate-500 dark:bg-surface-800': results()!.status === 'CLOSED',
                    'bg-amber-50 text-amber-600': results()!.status === 'DRAFT'
                  }">
              {{ results()!.status === 'ACTIVE' ? 'Folyamatban' : 'Lezárt' }}
            </span>
          </div>

          <div class="flex flex-wrap gap-6">
            <!-- Total votes -->
            <div class="flex items-center gap-3 text-slate-500">
              <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                <i class="pi pi-users text-blue-600"></i>
              </div>
              <div>
                <span class="text-2xl font-black">{{ results()!.total_votes }}</span>
                <span class="text-sm font-bold ml-2">szavazat összesen</span>
              </div>
            </div>

            <!-- Election Year / Type Info -->
            <div *ngIf="sim()?.use_constituencies" class="flex items-center gap-3 text-slate-500">
              <div class="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                <i class="pi pi-map text-purple-600"></i>
              </div>
              <div>
                <span class="text-xl font-black">{{ sim()?.election_year || 'Folyamatos' }}</span>
                <span class="text-xs font-bold block opacity-60 uppercase">{{ sim()?.constituency_type || 'Választás' }}</span>
              </div>
            </div>
          </div>

          <!-- Live badge -->
          <div *ngIf="results()!.status === 'ACTIVE'" class="mt-6 flex items-center gap-2 text-emerald-600 text-xs font-black uppercase tracking-widest">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Élő eredmények — frissül ahogy szavazatok érkeznek
          </div>
        </div>

        <!-- Tab switcher -->
        <div *ngIf="sim()?.use_constituencies" class="flex p-1.5 bg-slate-100 dark:bg-surface-900 rounded-2xl w-fit mx-auto mb-8">
          <button (click)="viewType.set('national')"
                  class="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                  [ngClass]="viewType() === 'national' ? 'bg-white dark:bg-surface-800 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'">
            Országos listás
          </button>
          <button (click)="viewType.set('constituency')"
                  class="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                  [ngClass]="viewType() === 'constituency' ? 'bg-white dark:bg-surface-800 text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'">
            Egyéni választókerületi
          </button>
        </div>

        <!-- NATIONAL VIEW -->
        <div *ngIf="viewType() === 'national'" class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div *ngFor="let q of results()!.questions; let i = index"
               class="card-premium p-8">
            <div class="flex items-start gap-4 mb-6">
              <div class="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm flex-shrink-0">
                {{ i + 1 }}
              </div>
              <div>
                <h2 class="text-lg font-black tracking-tight leading-snug">
                  {{ q.question_hu }}
                </h2>
                <p class="text-xs text-slate-400 font-bold mt-1">
                  {{ q.total_responses }} válasz
                </p>
              </div>
            </div>

            <!-- Bars -->
            <div class="space-y-4">
              <div *ngFor="let opt of sortedOptions(q)"
                   class="group">
                <div class="flex items-center justify-between mb-1.5">
                  <div class="flex items-center gap-2">
                    <div class="w-3 h-3 rounded-full flex-shrink-0"
                         [style.background]="opt.color || '#3B82F6'"></div>
                    <span class="text-sm font-bold">{{ opt.label_hu }}</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-sm font-black">{{ opt.percentage | number:'1.1-1' }}%</span>
                    <span class="text-xs text-slate-400 font-bold">({{ opt.vote_count }})</span>
                  </div>
                </div>
                <div class="h-3 bg-slate-100 dark:bg-surface-800 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-700 ease-out"
                       [style.width]="opt.percentage + '%'"
                       [style.background]="opt.color || '#3B82F6'">
                  </div>
                </div>
              </div>
            </div>

            <!-- Winner badge -->
            <div *ngIf="winner(q) as w"
                 class="mt-6 flex items-center gap-3 p-4 rounded-2xl border-2"
                 [style.border-color]="(w.color || '#3B82F6') + '40'"
                 [style.background]="(w.color || '#3B82F6') + '10'">
              <i class="pi pi-trophy" [style.color]="w.color || '#3B82F6'"></i>
              <div>
                <span class="text-xs font-black uppercase tracking-widest" [style.color]="w.color || '#3B82F6'">Vezető</span>
                <p class="font-black text-sm">{{ w.label_hu }} — {{ w.percentage | number:'1.1-1' }}%</p>
              </div>
            </div>
          </div>
        </div>

        <!-- CONSTITUENCY VIEW -->
        <div *ngIf="viewType() === 'constituency'" class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <!-- Search & Filter -->
          <div class="card-premium p-6 flex flex-col md:flex-row gap-4">
            <div class="relative flex-1">
              <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input [(ngModel)]="searchConst" type="text"
                     placeholder="Választókerület keresése..."
                     class="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-surface-800 text-sm font-medium outline-none focus:border-blue-500 transition-all">
            </div>
            <select [(ngModel)]="countyFilter"
                    class="px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-surface-800 text-sm font-medium outline-none focus:border-blue-500 transition-all">
              <option value="">Összes megye</option>
              <option *ngFor="let c of counties()" [value]="c">{{ c }}</option>
            </select>
          </div>

          <!-- Constituency list -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div *ngFor="let c of filteredConstResults()"
                 class="card-premium p-6 hover:shadow-xl transition-all group overflow-hidden relative">

              <!-- Party color accent -->
              <div *ngIf="c.candidates?.[0]" class="absolute right-0 top-0 w-1.5 h-full"
                   [style.background]="c.candidates[0].party_color || '#3B82F6'"></div>

              <div class="flex items-start justify-between gap-4 mb-4">
                <div class="min-w-0">
                  <h3 class="text-sm font-black text-slate-900 dark:text-white truncate" [title]="c.constituency_name_hu">
                    {{ c.constituency_name_hu }}
                  </h3>
                  <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    {{ c.county }} • {{ c.total_voters }} szavazó
                  </div>
                </div>
              </div>

              <!-- Top Candidate Snippet -->
              <div *ngIf="c.candidates?.[0]" class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-700 dark:text-slate-300 truncate pr-2">
                    {{ c.candidates[0].name }}
                  </span>
                  <span class="text-xs font-black text-blue-600">{{ c.candidates[0].percentage | number:'1.1-1' }}%</span>
                </div>
                <div class="h-1.5 bg-slate-100 dark:bg-surface-800 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-1000"
                       [style.width]="c.candidates[0].percentage + '%'"
                       [style.background]="c.candidates[0].party_color || '#3B82F6'">
                  </div>
                </div>
                <div class="text-[10px] font-black uppercase text-slate-400 tracking-tighter truncate">
                  {{ c.candidates[0].party_name || 'Független' }}
                </div>
              </div>

              <!-- View details button/overlay -->
              <button (click)="openConstDetails(c)"
                      class="mt-4 w-full py-2 bg-slate-50 dark:bg-surface-800 hover:bg-blue-600 hover:text-white text-slate-500 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all border border-slate-100 dark:border-slate-700">
                Részletes adatok →
              </button>
            </div>
          </div>

          <div *ngIf="filteredConstResults().length === 0" class="card-premium p-20 text-center text-slate-400">
             <i class="pi pi-search text-5xl mb-4 opacity-20"></i>
             <p class="font-bold">Nincs találat a keresési feltételeknek megfelelően.</p>
          </div>
        </div>

      </div>
    </div>

    <!-- Modal for detailed constituency breakdown (simple impl) -->
    <div *ngIf="selectedConst()" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" (click)="selectedConst.set(null)"></div>
      <div class="bg-white dark:bg-surface-900 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">
        <div class="p-8">
          <div class="flex items-start justify-between mb-8">
            <div>
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{{ selectedConst()!.constituency_name_hu }}</h2>
              <p class="text-slate-500 font-bold text-sm">{{ selectedConst()!.county }} • {{ selectedConst()!.total_voters }} összes szavazat</p>
            </div>
            <button (click)="selectedConst.set(null)" class="w-10 h-10 rounded-full bg-slate-100 dark:bg-surface-800 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">
              <i class="pi pi-times"></i>
            </button>
          </div>

          <div class="space-y-6">
            <div *ngFor="let cand of selectedConst()!.candidates" class="space-y-2">
              <div class="flex items-center justify-between">
                <div>
                  <div class="text-sm font-black text-slate-900 dark:text-white">{{ cand.name }}</div>
                  <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{{ cand.party_name || 'Független' }}</div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-black text-slate-900 dark:text-white">{{ cand.percentage | number:'1.1-1' }}%</div>
                  <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{{ cand.vote_count }} szavazat</div>
                </div>
              </div>
              <div class="h-2 bg-slate-100 dark:bg-surface-800 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-700"
                     [style.width]="cand.percentage + '%'"
                     [style.background]="cand.party_color || '#3B82F6'"></div>
              </div>
            </div>
          </div>
        </div>
        <div class="p-6 bg-slate-50 dark:bg-surface-800 border-t border-slate-100 dark:border-slate-700 flex justify-end">
          <button (click)="selectedConst.set(null)" class="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all">
            Bezárás
          </button>
        </div>
      </div>
    </div>
  `
})
export class SimulationResultsComponent implements OnInit {
  private simService = inject(SimulationService);
  private constService = inject(ConstituencyService);
  private route = inject(ActivatedRoute);

  results = signal<SimulationResults | null>(null);
  sim = signal<Simulation | null>(null);
  constResults = signal<any[]>([]);
  loading = signal(true);
  error = signal(false);
  simId = '';

  viewType = signal<'national' | 'constituency'>('national');
  searchConst = '';
  countyFilter = '';
  selectedConst = signal<any | null>(null);

  counties = computed(() => {
    const list = this.constResults().map(c => c.county).filter(Boolean);
    return [...new Set(list)].sort();
  });

  filteredConstResults = computed(() => {
    let list = this.constResults();
    if (this.countyFilter) {
      list = list.filter(c => c.county === this.countyFilter);
    }
    if (this.searchConst) {
      const q = this.searchConst.toLowerCase();
      list = list.filter(c => c.constituency_name_hu.toLowerCase().includes(q));
    }
    return list;
  });

  ngOnInit() {
    this.simId = this.route.snapshot.paramMap.get('id') || '';
    this.loadResults();
    this.loadSim();
  }

  loadSim() {
    this.simService.getSimulation(this.simId).subscribe({
      next: (data) => {
        this.sim.set(data);
        if (data.use_constituencies) {
          this.loadConstituencyResults();
        }
      }
    });
  }

  loadResults() {
    this.loading.set(true);
    this.simService.getResults(this.simId).subscribe({
      next: (data) => { this.results.set(data); this.loading.set(false); },
      error: () => { this.error.set(true); this.loading.set(false); }
    });
  }

  loadConstituencyResults() {
    this.constService.getConstituencyResults(this.simId).subscribe({
      next: (data) => {
        this.constResults.set(data.by_constituency || []);
      }
    });
  }

  sortedOptions(q: QuestionResult): OptionResult[] {
    return [...q.options].sort((a, b) => b.vote_count - a.vote_count);
  }

  winner(q: QuestionResult): OptionResult | null {
    if (!q.options.length || q.total_responses === 0) return null;
    const top = [...q.options].sort((a, b) => b.vote_count - a.vote_count)[0];
    return top.vote_count > 0 ? top : null;
  }

  openConstDetails(c: any) {
    this.selectedConst.set(c);
  }
}
