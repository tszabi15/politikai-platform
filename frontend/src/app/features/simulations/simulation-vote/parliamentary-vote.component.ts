import { Component, OnInit, inject, signal, computed, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { ConstituencyService, Constituency, SimulationCandidate } from '../constituency.service';
import { SimulationService, Simulation } from '../simulation.service';
import { AuthService } from '../../../core/auth/auth.service';

type VoteStep = 'select-constituency' | 'constituency-ballot' | 'party-ballot' | 'confirm' | 'done';

interface BallotAnswer {
  question_id: string;
  selected_options: string[];
}

@Component({
  selector: 'app-parliamentary-vote',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto px-4 py-8">

      <!-- Back -->
      <div class="flex items-center gap-3 mb-8">
        <a [routerLink]="['/simulations', sim.id]"
           class="text-slate-400 hover:text-blue-600 transition-colors text-xs font-black uppercase tracking-widest flex items-center gap-2">
          <i class="pi pi-arrow-left text-xs"></i> Vissza
        </a>
        <div class="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
        <span class="text-xs font-black uppercase tracking-widest text-slate-400">{{ sim.type === 'PARLIAMENTARY' ? 'Parlamenti szavazás' : sim.type === 'EU' ? 'EU-s szavazás' : 'Helyhatósági szavazás' }}</span>
      </div>

      <!-- Header -->
      <div class="card-premium p-6 mb-6">
        <h1 class="text-xl font-black text-slate-900 dark:text-white tracking-tight">{{ sim.title_hu }}</h1>
        <p *ngIf="sim.description_hu" class="text-slate-500 text-sm mt-1">{{ sim.description_hu }}</p>
      </div>

      <!-- Progress bar (PARLIAMENTARY has 3 steps, EU has 1) -->
      <div class="mb-8">
        <div class="flex items-center gap-0">
          <ng-container *ngFor="let s of steps; let i = index">
            <div class="flex items-center gap-2 flex-1" [class.opacity-40]="currentStepIndex() < i">
              <div class="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 transition-all duration-300"
                   [ngClass]="currentStepIndex() > i ? 'bg-emerald-500 text-white' : currentStepIndex() === i ? 'bg-blue-600 text-white ring-4 ring-blue-200 dark:ring-blue-900' : 'bg-slate-100 dark:bg-surface-800 text-slate-400'">
                <i *ngIf="currentStepIndex() > i" class="pi pi-check text-xs"></i>
                <span *ngIf="currentStepIndex() <= i">{{ i + 1 }}</span>
              </div>
              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap hidden sm:block">{{ s }}</span>
            </div>
            <div *ngIf="i < steps.length - 1" class="flex-1 h-0.5 bg-slate-200 dark:bg-slate-700 mx-2 max-w-16"></div>
          </ng-container>
        </div>
      </div>

      <!-- Step 1: Constituency Selector (PARLIAMENTARY / MUNICIPAL only) -->
      <div *ngIf="step() === 'select-constituency'" class="card-premium p-8 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div>
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-1">Válaszd ki a választókerületed</h2>
          <p class="text-slate-500 text-sm">Az egyéni képviselőjelöltek listája a lakóhelyed alapján változik.</p>
        </div>

        <!-- County filter -->
        <div>
          <label class="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Megye / Terület szűrő</label>
          <select [(ngModel)]="selectedCounty" (ngModelChange)="filterConstituencies()"
                  class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none">
            <option value="">Összes megye</option>
            <option *ngFor="let c of counties()" [value]="c">{{ c }}</option>
          </select>
        </div>

        <!-- Search -->
        <div class="relative">
          <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input [(ngModel)]="searchConst" (ngModelChange)="filterConstituencies()" type="text"
                 placeholder="Keresés választókerület szerint..."
                 class="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none">
        </div>

        <!-- List -->
        <div class="space-y-2 max-h-80 overflow-y-auto pr-1">
          <button *ngFor="let c of filteredConstituencies()"
                  (click)="selectConstituency(c)"
                  class="w-full text-left p-4 rounded-2xl border-2 transition-all duration-200 flex items-center gap-4"
                  [ngClass]="selectedConstituency()?.id === c.id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-100 dark:border-slate-800 hover:border-blue-300 bg-white dark:bg-surface-900'">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs text-white"
                 [style.background]="selectedConstituency()?.id === c.id ? '#2563EB' : '#94A3B8'">
              {{ c.code.split('-').pop() }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-black text-slate-900 dark:text-white text-sm leading-tight">{{ c.name_hu }}</div>
              <div class="text-xs text-slate-400 mt-0.5 font-medium">{{ c.county }} — {{ c.region }}</div>
            </div>
            <i *ngIf="selectedConstituency()?.id === c.id" class="pi pi-check-circle text-blue-600"></i>
          </button>
        </div>

        <button (click)="gotoConstituencyBallot()"
                [disabled]="!selectedConstituency()"
                class="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-blue-600/30">
          Tovább → Egyéni szavazólap
        </button>
      </div>

      <!-- Step 2: Constituency Ballot (Egyéni szavazólap) -->
      <div *ngIf="step() === 'constituency-ballot'" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div class="card-premium p-6">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <i class="pi pi-user text-white"></i>
            </div>
            <div>
              <span class="text-[10px] font-black uppercase tracking-widest text-blue-600">1. szavazólap</span>
              <h2 class="text-lg font-black text-slate-900 dark:text-white">Egyéni jelöltre szavazás</h2>
            </div>
          </div>
          <div class="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-xs font-bold text-blue-700 dark:text-blue-300">
            <i class="pi pi-map-marker mr-2"></i>{{ selectedConstituency()?.name_hu }}
          </div>
        </div>

        <!-- Constituency loading -->
        <div *ngIf="loadingCand()" class="card-premium p-8 text-center">
          <i class="pi pi-spin pi-spinner text-3xl text-blue-600 mb-3"></i>
          <p class="text-slate-500 font-bold text-sm">Jelöltek betöltése...</p>
        </div>

        <!-- No candidates defined -->
        <div *ngIf="!loadingCand() && constituencyCandidates().length === 0"
             class="card-premium p-8 text-center">
          <i class="pi pi-info-circle text-4xl text-slate-300 mb-4"></i>
          <p class="font-black text-slate-600 dark:text-slate-300">Ehhez a választókerülethez még nem lettek jelöltek hozzáadva.</p>
          <p class="text-slate-400 text-sm mt-1">Kihagyhatod ezt a szavazólapot, és csak a pártlistára szavazhatsz.</p>
          <button (click)="skipConstituencyBallot()"
                  class="mt-4 px-6 py-3 bg-slate-100 dark:bg-surface-800 text-slate-700 dark:text-slate-300 rounded-xl font-black text-sm hover:bg-slate-200 transition-all">
            Kihagyás → Pártlista szavazás
          </button>
        </div>

        <!-- Candidate list -->
        <div *ngIf="!loadingCand() && constituencyCandidates().length > 0" class="space-y-3">
          <div *ngFor="let cand of constituencyCandidates()"
               class="card-premium p-5 cursor-pointer transition-all duration-200 border-2"
               [ngClass]="selectedConstCandidate() === cand.id
                 ? 'border-blue-600 shadow-lg shadow-blue-600/10'
                 : 'border-transparent hover:border-blue-200'"
               (click)="selectConstCandidate(cand)">
            <div class="flex items-center gap-4">
              <!-- Photo -->
              <div class="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-surface-800">
                <img *ngIf="cand.photo_url" [src]="cand.photo_url" [alt]="cand.name"
                     class="w-full h-full object-cover">
                <div *ngIf="!cand.photo_url"
                     class="w-full h-full flex items-center justify-center font-black text-xl"
                     [style.background]="cand.party_color || '#3B82F6'"
                     [style.color]="'white'">
                  {{ cand.name[0] }}
                </div>
              </div>
              <!-- Info -->
              <div class="flex-1 min-w-0">
                <div class="font-black text-slate-900 dark:text-white">{{ cand.name }}</div>
                <div *ngIf="cand.party_name"
                     class="text-xs font-bold mt-1 px-2 py-0.5 rounded-lg inline-block"
                     [style.background]="(cand.party_color || '#3B82F6') + '20'"
                     [style.color]="cand.party_color || '#3B82F6'">
                  {{ cand.party_name }}
                </div>
                <p *ngIf="cand.bio" class="text-xs text-slate-500 mt-1 line-clamp-1">{{ cand.bio }}</p>
              </div>
              <!-- Radio indicator -->
              <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                   [ngClass]="selectedConstCandidate() === cand.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300 dark:border-slate-600'">
                <div *ngIf="selectedConstCandidate() === cand.id" class="w-2 h-2 rounded-full bg-white"></div>
              </div>
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button (click)="step.set('select-constituency')"
                    class="px-5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-sm text-slate-600 dark:text-slate-300 hover:border-blue-500 transition-all">
              ← Vissza
            </button>
            <button (click)="gotoPartyBallot()"
                    [disabled]="!selectedConstCandidate()"
                    class="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-black uppercase tracking-widest text-sm transition-all shadow-md shadow-blue-600/30">
              Tovább → 2. szavazólap (Pártlista)
            </button>
          </div>
        </div>
      </div>

      <!-- Step 3: Party List Ballot (Pártlista szavazólap) -->
      <div *ngIf="step() === 'party-ballot'" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div class="card-premium p-6">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
              <i class="pi pi-list text-white"></i>
            </div>
            <div>
              <span class="text-[10px] font-black uppercase tracking-widest text-purple-600">2. szavazólap</span>
              <h2 class="text-lg font-black text-slate-900 dark:text-white">Pártlistára szavazás</h2>
            </div>
          </div>
          <p class="text-slate-500 text-xs">Válaszd ki, melyik pártot támogatod a listás szavazaton.</p>
        </div>

        <!-- Party candidates (ballot_type = PARTY_LIST) -->
        <div *ngIf="loadingParty()" class="card-premium p-8 text-center">
          <i class="pi pi-spin pi-spinner text-3xl text-purple-600 mb-3"></i>
        </div>

        <!-- Generic question-based party ballot (from simulation questions) -->
        <div *ngIf="!loadingParty()" class="space-y-3">
          <ng-container *ngFor="let q of partyListQuestions()">
            <div class="card-premium p-6">
              <h3 class="font-black text-slate-900 dark:text-white mb-4">{{ q.question_hu }}</h3>
              <div class="space-y-3">
                <div *ngFor="let opt of q.options"
                     class="flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all"
                     [ngClass]="partyAnswers()[q.id] === opt.id
                       ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                       : 'border-transparent bg-slate-50 dark:bg-surface-800 hover:border-purple-200'"
                     (click)="selectPartyOption(q.id, opt.id)">
                  <div class="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                       [ngClass]="partyAnswers()[q.id] === opt.id ? 'border-purple-600 bg-purple-600' : 'border-slate-300'">
                    <div *ngIf="partyAnswers()[q.id] === opt.id" class="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <div class="w-3 h-3 rounded-full flex-shrink-0" [style.background]="opt.color || '#8B5CF6'"></div>
                  <span class="font-bold text-slate-900 dark:text-white text-sm">{{ opt.label_hu }}</span>
                </div>
              </div>
            </div>
          </ng-container>

          <!-- No party question defined — show party candidates -->
          <div *ngIf="partyListQuestions().length === 0 && partyCandidates().length === 0"
               class="card-premium p-8 text-center text-slate-400">
            <p class="font-bold">Nincs pártlista kérdés definiálva ehhez a szimulációhoz.</p>
          </div>

          <!-- Party candidates (from candidates, ballot_type PARTY_LIST) -->
          <div *ngIf="partyListQuestions().length === 0 && partyCandidates().length > 0">
            <div *ngFor="let cand of partyCandidates()"
                 class="card-premium p-5 cursor-pointer transition-all duration-200 border-2 mb-3"
                 [ngClass]="selectedPartyCandidate() === cand.id
                   ? 'border-purple-600 shadow-md shadow-purple-600/10'
                   : 'border-transparent hover:border-purple-200'"
                 (click)="selectedPartyCandidate.set(cand.id)">
              <div class="flex items-center gap-4">
                <div class="w-4 h-4 rounded-sm flex-shrink-0" [style.background]="cand.party_color || '#8B5CF6'"></div>
                <span class="font-black text-slate-900 dark:text-white flex-1">{{ cand.party_name || cand.name }}</span>
                <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                     [ngClass]="selectedPartyCandidate() === cand.id ? 'border-purple-600 bg-purple-600' : 'border-slate-300'">
                  <div *ngIf="selectedPartyCandidate() === cand.id" class="w-1.5 h-1.5 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <button (click)="step.set('constituency-ballot')"
                  class="px-5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-sm text-slate-600 dark:text-slate-300 hover:border-blue-500 transition-all">
            ← Vissza
          </button>
          <button (click)="gotoConfirm()"
                  [disabled]="!canProceedFromParty()"
                  class="flex-1 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-black uppercase tracking-widest text-sm transition-all shadow-md shadow-purple-600/30">
            Tovább → Megerősítés
          </button>
        </div>
      </div>

      <!-- Step 4: Confirm -->
      <div *ngIf="step() === 'confirm'" class="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
        <div class="card-premium p-8">
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Szavazat összefoglalója</h2>

          <div class="space-y-5">
            <!-- Constituency -->
            <div *ngIf="selectedConstituency()" class="flex items-start gap-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20">
              <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
                <i class="pi pi-map-marker text-white text-sm"></i>
              </div>
              <div>
                <span class="text-[10px] font-black uppercase tracking-widest text-blue-600">Választókerület</span>
                <p class="font-black text-slate-900 dark:text-white text-sm mt-0.5">{{ selectedConstituency()!.name_hu }}</p>
              </div>
            </div>

            <!-- Constituency candidate -->
            <div *ngIf="getConstCandidateName()" class="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-surface-800">
              <div class="w-10 h-10 rounded-xl bg-slate-600 flex items-center justify-center flex-shrink-0">
                <i class="pi pi-user text-white text-sm"></i>
              </div>
              <div>
                <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">1. szavazólap — Egyéni jelölt</span>
                <p class="font-black text-slate-900 dark:text-white text-sm mt-0.5">{{ getConstCandidateName() }}</p>
              </div>
            </div>

            <!-- Party -->
            <div *ngIf="getPartySelectionName()" class="flex items-start gap-4 p-4 rounded-2xl bg-purple-50 dark:bg-purple-900/20">
              <div class="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center flex-shrink-0">
                <i class="pi pi-list text-white text-sm"></i>
              </div>
              <div>
                <span class="text-[10px] font-black uppercase tracking-widest text-purple-600">2. szavazólap — Pártlista</span>
                <p class="font-black text-slate-900 dark:text-white text-sm mt-0.5">{{ getPartySelectionName() }}</p>
              </div>
            </div>
          </div>

          <div class="mt-6 p-4 rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20">
            <p class="text-xs font-bold text-amber-700 dark:text-amber-400">
              <i class="pi pi-info-circle mr-2"></i>
              Ez egy szimulációs szavazás — a leadott szavazat nem befolyásolja a valódi választásokat.
            </p>
          </div>
        </div>

        <div class="flex gap-3">
          <button (click)="step.set('party-ballot')"
                  class="px-5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-sm text-slate-600 dark:text-slate-300 hover:border-blue-500 transition-all">
            ← Vissza
          </button>
          <button (click)="submitVote()" [disabled]="submitting()"
                  class="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-emerald-600/30">
            <i *ngIf="submitting()" class="pi pi-spin pi-spinner mr-2"></i>
            {{ submitting() ? 'Leadás...' : '✓ Szavazat leadása' }}
          </button>
        </div>

        <p *ngIf="errorMsg()" class="text-red-500 font-bold text-sm text-center">{{ errorMsg() }}</p>
      </div>

      <!-- Done -->
      <div *ngIf="step() === 'done'" class="card-premium p-12 text-center animate-in fade-in zoom-in-95 duration-300">
        <div class="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-6">
          <i class="pi pi-check-circle text-emerald-500 text-4xl"></i>
        </div>
        <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Szavazat leadva!</h2>
        <p class="text-slate-500 text-sm mb-8">Köszönjük a szimulációban való részvételt.</p>
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <a [routerLink]="['/simulations', sim.id, 'results']"
             class="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-sm hover:bg-blue-700 transition-all shadow-md shadow-blue-600/30">
            Eredmények megtekintése →
          </a>
          <a routerLink="/simulations"
             class="px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-black text-sm hover:border-blue-500 transition-all">
            Szimulációk listája
          </a>
        </div>
      </div>

    </div>
  `
})
export class ParliamentaryVoteComponent implements OnInit {
  @Input() sim!: Simulation;

  private constService = inject(ConstituencyService);
  private simService = inject(SimulationService);
  private authService = inject(AuthService);
  private router = inject(Router);

  // ── State ──────────────────────────────────────────────────────────────────

  step = signal<VoteStep>('select-constituency');
  currentStepIndex = computed(() => {
    const map: Record<VoteStep, number> = {
      'select-constituency': 0, 'constituency-ballot': 1,
      'party-ballot': 2, 'confirm': 3, 'done': 4
    };
    return map[this.step()];
  });

  // EU / simple choice = 1 step, PARLIAMENTARY = 3 steps
  get steps(): string[] {
    if (this.sim?.type === 'EU') return ['Pártlista', 'Megerősítés'];
    if (this.sim?.type === 'MUNICIPAL') return ['Szavazókör', 'Polgármester', 'Lista', 'Megerősítés'];
    return ['Választókerület', 'Egyéni (1. lap)', 'Pártlista (2. lap)', 'Megerősítés'];
  }

  // Constituencies
  allConstituencies = signal<Constituency[]>([]);
  filteredConstituencies = signal<Constituency[]>([]);
  selectedConstituency = signal<Constituency | null>(null);
  counties = computed(() => [...new Set(this.allConstituencies().map(c => c.county || '').filter(Boolean))].sort());
  selectedCounty = '';
  searchConst = '';

  // Candidates
  loadingCand = signal(true);
  loadingParty = signal(false);
  constituencyCandidates = signal<SimulationCandidate[]>([]);
  partyCandidates = signal<SimulationCandidate[]>([]);

  // Selections
  selectedConstCandidate = signal<string>('');
  selectedPartyCandidate = signal<string>('');
  partyAnswers = signal<Record<string, string>>({});  // question_id → option_id

  submitting = signal(false);
  errorMsg = signal('');

  // ── Computed from simulation questions ────────────────────────────────────

  partyListQuestions = computed(() =>
    (this.sim?.questions || []).filter(q =>
      q.type === 'PARTY_CHOICE' || q.type === 'SINGLE_CHOICE'
    )
  );

  ngOnInit() {
    const ctype = this.sim?.constituency_type || (this.sim?.type === 'EU' ? 'EU' : 'PARLIAMENTARY');

    // EU only needs party ballot
    if (this.sim?.type === 'EU') {
      this.step.set('party-ballot');
      this.loadPartyCandidates();
      return;
    }

    this.constService.getConstituencies(ctype).subscribe({
      next: (list) => {
        this.allConstituencies.set(list);
        this.filteredConstituencies.set(list);
        this.loadingCand.set(false);

        // Auto-select from user profile if set
        const user: any = this.authService.currentUser();
        if (user?.constituency_id) {
          const found = list.find(c => c.id === user.constituency_id);
          if (found) {
            this.selectedConstituency.set(found);
          }
        }
      },
      error: () => this.loadingCand.set(false)
    });
  }

  filterConstituencies() {
    let list = this.allConstituencies();
    if (this.selectedCounty) list = list.filter(c => c.county === this.selectedCounty);
    if (this.searchConst) {
      const q = this.searchConst.toLowerCase();
      list = list.filter(c => c.name_hu.toLowerCase().includes(q) || c.county?.toLowerCase().includes(q));
    }
    this.filteredConstituencies.set(list);
  }

  selectConstituency(c: Constituency) {
    this.selectedConstituency.set(c);
  }

  gotoConstituencyBallot() {
    if (!this.selectedConstituency()) return;
    this.step.set('constituency-ballot');
    this.loadingCand.set(true);
    this.constService.getCandidates(this.sim.id, this.selectedConstituency()!.id, 'CONSTITUENCY').subscribe({
      next: (cands) => { this.constituencyCandidates.set(cands); this.loadingCand.set(false); },
      error: () => this.loadingCand.set(false)
    });
  }

  selectConstCandidate(cand: SimulationCandidate) {
    this.selectedConstCandidate.set(cand.id);
  }

  skipConstituencyBallot() {
    this.step.set('party-ballot');
    this.loadPartyCandidates();
  }

  gotoPartyBallot() {
    this.step.set('party-ballot');
    this.loadPartyCandidates();
  }

  loadPartyCandidates() {
    this.loadingParty.set(true);
    this.constService.getCandidates(this.sim.id, undefined, 'PARTY_LIST').subscribe({
      next: (cands) => { this.partyCandidates.set(cands); this.loadingParty.set(false); },
      error: () => this.loadingParty.set(false)
    });
  }

  selectPartyOption(questionId: string, optionId: string) {
    const current = { ...this.partyAnswers() };
    current[questionId] = optionId;
    this.partyAnswers.set(current);
  }

  canProceedFromParty(): boolean {
    if (this.partyListQuestions().length > 0) {
      return this.partyListQuestions().every(q => !!this.partyAnswers()[q.id]);
    }
    return !!this.selectedPartyCandidate() || this.partyCandidates().length === 0;
  }

  gotoConfirm() { this.step.set('confirm'); }

  getConstCandidateName(): string | null {
    const cand = this.constituencyCandidates().find(c => c.id === this.selectedConstCandidate());
    return cand ? cand.name : null;
  }

  getPartySelectionName(): string | null {
    if (this.partyListQuestions().length > 0) {
      const names: string[] = [];
      for (const q of this.partyListQuestions()) {
        const optId = this.partyAnswers()[q.id];
        const opt = q.options.find((o: any) => o.id === optId);
        if (opt) names.push(opt.label_hu);
      }
      return names.join(', ') || null;
    }
    const cand = this.partyCandidates().find(c => c.id === this.selectedPartyCandidate());
    return cand ? (cand.party_name || cand.name) : null;
  }

  submitVote() {
    this.submitting.set(true);
    this.errorMsg.set('');

    const answers: BallotAnswer[] = [];

    // Constituency candidate answer (synthetic question for tracking)
    if (this.selectedConstCandidate()) {
      answers.push({
        question_id: 'constituency_candidate',
        selected_options: [this.selectedConstCandidate()]
      });
    }

    // Party answers (from simulation questions)
    if (this.partyListQuestions().length > 0) {
      for (const q of this.partyListQuestions()) {
        const optId = this.partyAnswers()[q.id];
        if (optId) answers.push({ question_id: q.id, selected_options: [optId] });
      }
    } else if (this.selectedPartyCandidate()) {
      answers.push({
        question_id: 'party_list_candidate',
        selected_options: [this.selectedPartyCandidate()]
      });
    }

    const payload = {
      constituency_id: this.selectedConstituency()?.id || null,
      answers
    };

    this.simService.submitVote(this.sim.id, payload).subscribe({
      next: () => { this.submitting.set(false); this.step.set('done'); },
      error: (err) => {
        this.submitting.set(false);
        this.errorMsg.set(err.error?.detail || 'Hiba történt a szavazás során.');
      }
    });
  }
}
