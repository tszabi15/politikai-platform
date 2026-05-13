import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SimulationService, Simulation, SimulationQuestion, VoteAnswer } from '../simulation.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ParliamentaryVoteComponent } from '../simulation-vote/parliamentary-vote.component';

@Component({
  selector: 'app-simulation-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ParliamentaryVoteComponent],
  template: `
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <!-- Back link -->
      <a routerLink="/simulations"
         class="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors text-xs font-black uppercase tracking-widest mb-8">
        <i class="pi pi-arrow-left text-xs"></i> Szimulációk
      </a>

      <!-- Loading -->
      <div *ngIf="loading()" class="card-premium p-12 animate-pulse">
        <div class="h-6 bg-slate-100 dark:bg-surface-800 rounded w-1/4 mb-4"></div>
        <div class="h-8 bg-slate-100 dark:bg-surface-800 rounded w-3/4 mb-2"></div>
        <div class="h-4 bg-slate-100 dark:bg-surface-800 rounded w-full"></div>
      </div>

      <!-- Parliamentary / EU / Municipal wizard -->
      <app-parliamentary-vote
        *ngIf="!loading() && sim() && useWizard()"
        [sim]="sim()!">
      </app-parliamentary-vote>

      <!-- Generic flow (CUSTOM / REFERENDUM) -->
      <ng-container *ngIf="!loading() && sim() && !useWizard()">

      <!-- Already voted -->
      <div *ngIf="!loading() && alreadyVoted()"
           class="card-premium p-12 text-center space-y-4">
        <div class="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto">
          <i class="pi pi-check-circle text-4xl text-emerald-500"></i>
        </div>
        <h2 class="text-2xl font-black text-slate-900 dark:text-white">Már szavaztál!</h2>
        <p class="text-slate-500">Köszönjük, hogy részt vettél ebben a szimulációban.</p>
        <a [routerLink]="['/simulations', simId, 'results']"
           class="inline-block mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-600/30">
          Eredmények megtekintése →
        </a>
      </div>

      <!-- Not active -->
      <div *ngIf="!loading() && sim() && sim()!.status !== 'ACTIVE' && !alreadyVoted()"
           class="card-premium p-12 text-center space-y-4">
        <i class="pi pi-lock text-5xl text-slate-300"></i>
        <h2 class="text-2xl font-black text-slate-900 dark:text-white">
          {{ sim()!.status === 'DRAFT' ? 'Hamarosan elérhető' : 'Lezárt szimuláció' }}
        </h2>
        <p class="text-slate-500">Ez a szimuláció már nem fogad szavazatokat.</p>
        <a [routerLink]="['/simulations', simId, 'results']"
           class="inline-block mt-2 px-8 py-3 bg-slate-800 dark:bg-white text-white dark:text-slate-900 rounded-xl font-black text-sm uppercase tracking-widest hover:opacity-90 transition-all">
          Eredmények →
        </a>
      </div>

      <!-- Vote success -->
      <div *ngIf="voteSuccess()"
           class="card-premium p-12 text-center space-y-4 animate-in fade-in duration-300">
        <div class="w-24 h-24 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
          <i class="pi pi-check-circle text-5xl text-emerald-500"></i>
        </div>
        <h2 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Sikeres szavazás!</h2>
        <p class="text-slate-500 font-medium">Szavazatodat sikeresen rögzítettük.</p>
        <a [routerLink]="['/simulations', simId, 'results']"
           class="inline-block mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-600/30">
          Eredmények megtekintése →
        </a>
      </div>

      <!-- Vote form -->
      <div *ngIf="!loading() && sim() && sim()!.status === 'ACTIVE' && !alreadyVoted() && !voteSuccess()"
           class="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">

        <!-- Sim header -->
        <div class="card-premium p-8">
          <div class="flex items-center gap-3 mb-4">
            <span class="text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">
              <i class="pi pi-clock mr-1"></i> Aktív
            </span>
            <span class="text-xs text-slate-400 font-bold">{{ sim()!.total_votes }} szavazat eddig</span>
          </div>
          <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-3">
            {{ sim()!.title_hu }}
          </h1>
          <p *ngIf="sim()!.description_hu" class="text-slate-500 leading-relaxed font-medium">
            {{ sim()!.description_hu }}
          </p>

          <!-- Progress bar -->
          <div class="mt-6 flex items-center gap-3">
            <div class="flex-1 h-1.5 bg-slate-100 dark:bg-surface-800 rounded-full overflow-hidden">
              <div class="h-full bg-blue-600 rounded-full transition-all duration-500"
                   [style.width]="progressWidth()"></div>
            </div>
            <span class="text-xs text-slate-400 font-black tracking-widest uppercase whitespace-nowrap">
              {{ currentStep() + 1 }} / {{ sim()!.questions.length }}
            </span>
          </div>
        </div>

        <!-- Current question -->
        <div *ngIf="currentQuestion()" class="card-premium p-8">
          <div class="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-3">
            {{ currentStep() + 1 }}. kérdés
          </div>
          <h2 class="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug mb-8">
            {{ currentQuestion()!.question_hu }}
          </h2>

          <!-- Options -->
          <div class="space-y-3">
            <button *ngFor="let opt of currentQuestion()!.options"
                    (click)="selectOption(opt.id)"
                    [class]="isSelected(opt.id)
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md shadow-blue-500/10'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-900 hover:border-blue-300 dark:hover:border-blue-700'"
                    class="w-full flex items-center gap-4 p-5 border-2 rounded-2xl text-left transition-all duration-200 group">
              <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all"
                   [class]="isSelected(opt.id)
                     ? 'border-blue-500 bg-blue-500'
                     : 'border-slate-300 dark:border-slate-600'">
                <i *ngIf="isSelected(opt.id)" class="pi pi-check text-white text-[10px]"></i>
              </div>
              <div class="flex items-center gap-3 flex-1 min-w-0">
                <div *ngIf="opt.color" class="w-3.5 h-3.5 rounded-full flex-shrink-0"
                     [style.background]="opt.color"></div>
                <span class="font-bold text-slate-800 dark:text-white text-sm leading-snug">{{ opt.label_hu }}</span>
              </div>
            </button>
          </div>

          <!-- Required hint -->
          <p *ngIf="currentQuestion()!.is_required && !hasAnswerForCurrent()"
             class="mt-4 text-xs text-amber-500 font-bold flex items-center gap-1.5">
            <i class="pi pi-exclamation-triangle"></i>
            Kötelező kérdés
          </p>
        </div>

        <!-- Navigation -->
        <div class="flex items-center justify-between">
          <button *ngIf="currentStep() > 0"
                  (click)="prevStep()"
                  class="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-black uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 transition-all">
            ← Vissza
          </button>
          <div *ngIf="currentStep() === 0"></div>

          <!-- Next -->
          <button *ngIf="currentStep() < (sim()?.questions?.length ?? 0) - 1"
                  (click)="nextStep()"
                  [disabled]="currentQuestion()!.is_required && !hasAnswerForCurrent()"
                  class="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-black uppercase tracking-widest transition-all shadow-md shadow-blue-600/30">
            Következő →
          </button>

          <!-- Submit -->
          <button *ngIf="currentStep() === (sim()?.questions?.length ?? 0) - 1"
                  (click)="submitVote()"
                  [disabled]="submitting() || (currentQuestion()!.is_required && !hasAnswerForCurrent())"
                  class="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-black uppercase tracking-widest transition-all shadow-md shadow-emerald-600/30">
            <i *ngIf="submitting()" class="pi pi-spin pi-spinner mr-2"></i>
            {{ submitting() ? 'Küldés...' : 'Szavazat leadása ✓' }}
          </button>
        </div>

        <!-- Not logged in warning -->
        <div *ngIf="!isLoggedIn()" class="card-premium p-6 flex items-center gap-4 border-l-4 border-amber-400">
          <i class="pi pi-exclamation-triangle text-amber-400 text-xl"></i>
          <div>
            <p class="font-black text-slate-900 dark:text-white text-sm">Bejelentkezés szükséges</p>
            <p class="text-slate-500 text-xs mt-0.5">A szavazáshoz kérjük, lépj be a fiókodba.</p>
          </div>
          <a routerLink="/login" class="ml-auto px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all">
            Belépés
          </a>
        </div>
      </div>

      </ng-container>

    </div>
  `
})
export class SimulationDetailComponent implements OnInit {
  private simService = inject(SimulationService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  sim = signal<Simulation | null>(null);
  loading = signal(true);
  alreadyVoted = signal(false);
  voteSuccess = signal(false);
  submitting = signal(false);
  currentStep = signal(0);
  isLoggedIn = this.authService.isLoggedIn;
  simId = '';

  // Delegate to parliamentary wizard for PARLIAMENTARY / EU / MUNICIPAL types
  useWizard = computed(() => {
    const t = this.sim()?.type;
    return t === 'PARLIAMENTARY' || t === 'EU' || t === 'MUNICIPAL';
  });

  // answers map: question_id → selected_option_ids[]
  answers = signal<Map<string, string[]>>(new Map());

  ngOnInit() {
    this.simId = this.route.snapshot.paramMap.get('id') || '';
    this.loadSim();
  }

  loadSim() {
    this.loading.set(true);
    this.simService.getSimulation(this.simId).subscribe({
      next: (data) => {
        this.sim.set(data);
        this.loading.set(false);
        if (this.isLoggedIn()) this.checkMyVote();
      },
      error: () => this.loading.set(false)
    });
  }

  checkMyVote() {
    this.simService.getMyVote(this.simId).subscribe({
      next: (r) => this.alreadyVoted.set(r.voted),
      error: () => {}
    });
  }

  currentQuestion(): SimulationQuestion | null {
    const questions = this.sim()?.questions ?? [];
    return questions[this.currentStep()] ?? null;
  }

  isSelected(optId: string): boolean {
    const q = this.currentQuestion();
    if (!q) return false;
    return (this.answers().get(q.id) || []).includes(optId);
  }

  selectOption(optId: string) {
    const q = this.currentQuestion();
    if (!q) return;
    const current = new Map(this.answers());
    const prev = current.get(q.id) || [];

    if (q.allow_multiple) {
      const idx = prev.indexOf(optId);
      current.set(q.id, idx > -1 ? prev.filter(x => x !== optId) : [...prev, optId]);
    } else {
      current.set(q.id, [optId]);
    }
    this.answers.set(current);
  }

  hasAnswerForCurrent(): boolean {
    const q = this.currentQuestion();
    if (!q) return true;
    return (this.answers().get(q.id) || []).length > 0;
  }

  progressWidth(): string {
    const total = this.sim()?.questions?.length ?? 1;
    return `${((this.currentStep() + 1) / total) * 100}%`;
  }

  nextStep() {
    const max = (this.sim()?.questions?.length ?? 1) - 1;
    if (this.currentStep() < max) this.currentStep.update(s => s + 1);
  }

  prevStep() {
    if (this.currentStep() > 0) this.currentStep.update(s => s - 1);
  }

  submitVote() {
    if (!this.isLoggedIn()) { this.router.navigate(['/login']); return; }
    this.submitting.set(true);

    const answersArr: VoteAnswer[] = [];
    this.answers().forEach((opts, qId) => {
      answersArr.push({ question_id: qId, selected_options: opts });
    });

    this.simService.submitVote(this.simId, { answers: answersArr }).subscribe({
      next: () => { this.submitting.set(false); this.voteSuccess.set(true); },
      error: (err) => {
        this.submitting.set(false);
        alert(err.error?.detail || 'Hiba a szavazás során.');
      }
    });
  }
}
