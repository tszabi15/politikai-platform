import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { SimulationService, Simulation, SimulationCreate } from '../simulation.service';
import { ConstituencyService, Constituency, SimulationCandidate } from '../constituency.service';
import { AuthService } from '../../../core/auth/auth.service';
import { forkJoin, tap } from 'rxjs';

interface DraftOption {
  id: string;
  label_hu: string;
  label_en: string;
  color: string;
}

interface DraftQuestion {
  question_hu: string;
  question_en: string;
  type: string;
  options: DraftOption[];
  order_index: number;
  is_required: boolean;
  allow_multiple: boolean;
}

@Component({
  selector: 'app-simulation-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {{ editing() ? 'Szimuláció szerkesztése' : 'Új szimuláció' }}
          </h1>
          <p class="text-slate-500 text-sm mt-1">Parlamenti, EU vagy egyéb választási szimulációk</p>
        </div>
        <a routerLink="/admin/simulations"
           class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-black text-slate-600 dark:text-slate-300 hover:border-blue-500 transition-all">
          ← Vissza
        </a>
      </div>

      <!-- Tabs (for Edit mode) -->
      <div *ngIf="editing()" class="flex p-1 bg-slate-100 dark:bg-surface-900 rounded-2xl w-fit">
        <button (click)="activeTab.set('basic')"
                [class]="activeTab() === 'basic' ? 'bg-white dark:bg-surface-800 text-blue-600 shadow-sm' : 'text-slate-500'"
                class="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all">
          Alapadatok
        </button>
        <button (click)="activeTab.set('questions')"
                [class]="activeTab() === 'questions' ? 'bg-white dark:bg-surface-800 text-blue-600 shadow-sm' : 'text-slate-500'"
                class="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all">
          Kérdések
        </button>
        <button *ngIf="form.use_constituencies"
                (click)="activeTab.set('candidates')"
                [class]="activeTab() === 'candidates' ? 'bg-white dark:bg-surface-800 text-blue-600 shadow-sm' : 'text-slate-500'"
                class="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all">
          Jelöltek
        </button>
      </div>

      <!-- Form Content -->
      <div class="space-y-6">

        <!-- BASIC INFO TAB -->
        <div *ngIf="activeTab() === 'basic'" class="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
          <div class="card-premium p-8">
            <h2 class="text-lg font-black text-slate-900 dark:text-white mb-6">Alapadatok</h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="md:col-span-2 grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Cím (Magyar) *</label>
                  <input [(ngModel)]="form.title_hu" type="text" placeholder="pl. Országgyűlési választási szimuláció 2026"
                         class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                </div>
                <div>
                  <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Cím (English) *</label>
                  <input [(ngModel)]="form.title_en" type="text" placeholder="2026 Parliamentary Election Simulation"
                         class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                </div>
              </div>

              <div>
                <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Típus *</label>
                <select [(ngModel)]="form.type"
                        class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                  <option value="PARLIAMENTARY">🏛️ Parlamenti választás (OEVK + Lista)</option>
                  <option value="EU">🇪🇺 EU-s választás</option>
                  <option value="MUNICIPAL">📍 Önkormányzati választás</option>
                  <option value="REFERENDUM">🗳️ Népszavazás</option>
                  <option value="CUSTOM">📊 Egyéni</option>
                </select>
              </div>

              <div class="flex items-center gap-6 md:mt-8">
                <label class="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" [(ngModel)]="form.use_constituencies"
                         class="w-4 h-4 rounded accent-blue-600">
                  <span class="text-sm font-bold text-slate-700 dark:text-slate-300">Választókerületek használata</span>
                </label>
              </div>

              <div *ngIf="form.use_constituencies" class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Évszám</label>
                  <input [(ngModel)]="form.election_year" type="number" placeholder="2026"
                         class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                </div>
                <div>
                  <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Kerület típus</label>
                  <select [(ngModel)]="form.constituency_type"
                          class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                    <option value="PARLIAMENTARY">106 Egyéni Kerület (OEVK)</option>
                    <option value="EU">EP Lista</option>
                    <option value="MUNICIPAL">Települési / Megyei</option>
                  </select>
                </div>
              </div>

              <div class="md:col-span-2 grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Kezdés</label>
                  <input [(ngModel)]="form.starts_at" type="datetime-local"
                         class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                </div>
                <div>
                  <label class="block text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Lejárat</label>
                  <input [(ngModel)]="form.ends_at" type="datetime-local"
                         class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-slate-900 dark:text-white text-sm font-medium focus:border-blue-500 outline-none transition-all">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- QUESTIONS TAB -->
        <div *ngIf="activeTab() === 'questions'" class="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
          <div class="card-premium p-8">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-black text-slate-900 dark:text-white">Kérdések</h2>
              <button (click)="addQuestion()"
                      class="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all">
                + Kérdés hozzáadása
              </button>
            </div>

            <div *ngIf="questions.length === 0" class="text-center py-10 text-slate-400">
              <i class="pi pi-plus-circle text-4xl mb-3"></i>
              <p class="font-bold">Adj hozzá legalább egy kérdést (pl. Országos Lista választás)</p>
            </div>

            <div class="space-y-6">
              <div *ngFor="let q of questions; let qi = index"
                   class="border border-slate-100 dark:border-slate-800 rounded-3xl p-6 relative overflow-hidden">
                <!-- Drag/Order handle placeholder -->
                <div class="absolute left-0 top-0 w-1 h-full bg-blue-500 opacity-20"></div>

                <div class="flex items-center justify-between mb-4">
                  <span class="text-xs font-black uppercase tracking-widest text-blue-600">{{ qi + 1 }}. Kérdés</span>
                  <button (click)="removeQuestion(qi)"
                          class="text-slate-400 hover:text-red-500 transition-colors text-xs font-black uppercase tracking-widest">
                    <i class="pi pi-trash"></i> Törlés
                  </button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label class="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Kérdés (HU) *</label>
                    <input [(ngModel)]="q.question_hu" type="text" placeholder="pl. Melyik pártlistára szavaz?"
                           class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-800 text-sm font-medium outline-none focus:border-blue-500">
                  </div>
                  <div>
                    <label class="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Típus</label>
                    <select [(ngModel)]="q.type"
                            class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-800 text-sm font-medium outline-none focus:border-blue-500">
                      <option value="PARTY_CHOICE">Pártra szavazás (Lista)</option>
                      <option value="CANDIDATE_CHOICE">Jelöltre szavazás (OEVK)</option>
                      <option value="YES_NO">Igen/Nem</option>
                      <option value="SINGLE_CHOICE">Egyszeres választás</option>
                    </select>
                  </div>
                </div>

                <div class="flex gap-4 mb-4">
                   <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" [(ngModel)]="q.is_required" class="accent-blue-600">
                      <span class="text-xs font-bold">Kötelező</span>
                    </label>
                </div>

                <!-- Options -->
                <div *ngIf="q.type !== 'CANDIDATE_CHOICE'">
                  <div class="flex items-center justify-between mb-2">
                    <label class="text-[10px] font-black uppercase tracking-widest text-slate-400">Válaszlehetőségek</label>
                    <button (click)="addOption(qi)" class="text-xs text-blue-600 font-black uppercase tracking-widest">+ Opció</button>
                  </div>
                  <div class="space-y-2">
                    <div *ngFor="let opt of q.options; let oi = index" class="flex items-center gap-2">
                      <input [(ngModel)]="opt.color" type="color" class="w-8 h-8 rounded-lg border-0 cursor-pointer p-0 bg-transparent" title="Szín">
                      <input [(ngModel)]="opt.label_hu" type="text" placeholder="Név (HU)"
                             class="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-800 text-sm font-medium outline-none">
                      <button (click)="removeOption(qi, oi)" class="text-slate-400 hover:text-red-500">
                        <i class="pi pi-times"></i>
                      </button>
                    </div>
                  </div>
                </div>
                <div *ngIf="q.type === 'CANDIDATE_CHOICE'" class="p-4 bg-slate-50 dark:bg-surface-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
                  <p class="text-xs font-bold text-slate-500">A jelöltek a "Jelöltek" tabon kezelhetők kerületenként.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- CANDIDATES TAB -->
        <div *ngIf="activeTab() === 'candidates'" class="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
           <div class="card-premium p-8">
              <h2 class="text-lg font-black text-slate-900 dark:text-white mb-6">Jelöltek kezelése</h2>

              <!-- Add Candidate Form -->
              <div class="p-6 bg-slate-50 dark:bg-surface-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 mb-8">
                <h3 class="text-xs font-black uppercase tracking-widest text-slate-500 mb-4 text-center">Új jelölt rögzítése</h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div class="md:col-span-2">
                    <label class="block text-[10px] font-black uppercase text-slate-400 mb-1">Név *</label>
                    <input [(ngModel)]="newCand.name" type="text" placeholder="Jelölt neve"
                           class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-sm outline-none focus:border-blue-500">
                  </div>
                  <div>
                    <label class="block text-[10px] font-black uppercase text-slate-400 mb-1">Párt Név</label>
                    <input [(ngModel)]="newCand.party_name" type="text" placeholder="Független"
                           class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-sm outline-none focus:border-blue-500">
                  </div>
                  <div>
                    <label class="block text-[10px] font-black uppercase text-slate-400 mb-1">Szín</label>
                    <input [(ngModel)]="newCand.party_color" type="color"
                           class="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer">
                  </div>
                  <div class="md:col-span-2">
                    <label class="block text-[10px] font-black uppercase text-slate-400 mb-1">Választókerület *</label>
                    <select [(ngModel)]="newCand.constituency_id"
                            class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-800 text-sm outline-none focus:border-blue-500">
                      <option [ngValue]="null">--- Országos / Nem választókerületi ---</option>
                      <option *ngFor="let c of constituencies" [value]="c.id">{{ c.name_hu }} ({{ c.county }})</option>
                    </select>
                  </div>
                  <div class="md:col-span-3 flex justify-end">
                    <button (click)="submitCandidate()" [disabled]="!newCand.name"
                            class="px-8 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all disabled:opacity-50">
                      Hozzáadás
                    </button>
                  </div>
                </div>
              </div>

              <!-- Candidates List Actions -->
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-xs font-black uppercase tracking-widest text-slate-400">Rögzített jelöltek ({{ candidates.length }})</h3>
                <div class="flex gap-2">
                  <button (click)="showBulkImport.set(true)"
                          class="px-3 py-1.5 border border-blue-200 dark:border-blue-900 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all">
                    Tömeges import (JSON)
                  </button>
                  <div class="relative w-48">
                    <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]"></i>
                    <input [(ngModel)]="searchCand" type="text" placeholder="Keresés..."
                           class="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-surface-900 text-[10px] font-bold outline-none">
                  </div>
                </div>
              </div>

              <!-- Bulk Import Modal -->
              <div *ngIf="showBulkImport()" class="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                <div class="bg-white dark:bg-surface-900 w-full max-w-xl rounded-3xl shadow-2xl p-8 space-y-6">
                  <div>
                    <h3 class="text-xl font-black text-slate-900 dark:text-white mb-2">Tömeges import</h3>
                    <p class="text-xs text-slate-500">Másold ide a jelöltek listáját JSON formátumban. Példa:</p>
                    <pre class="bg-slate-50 dark:bg-surface-950 p-3 rounded-xl text-[10px] text-blue-600 mt-2 font-mono scrollbar-hide overflow-x-auto">
[
  {{ '{' }} "name": "Név", "party_name": "Párt", "constituency_id": "UUID-HERE" {{ '}' }}
]
                    </pre>
                  </div>
                  <textarea [(ngModel)]="bulkJson" rows="8" placeholder="[ ... ]"
                            class="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-surface-950 font-mono text-xs focus:border-blue-500 outline-none resize-none"></textarea>
                  
                  <div class="flex items-center justify-between">
                    <button (click)="loadOgy2022Sample()" class="text-[10px] font-black uppercase text-blue-600 hover:underline">
                      Minta OGY 2022 adatok betöltése
                    </button>
                    <div class="flex items-center gap-2">
                       <span *ngIf="constituencies.length === 0" class="text-[10px] text-red-500 font-bold animate-pulse">
                         ⚠️ Nincs betöltött választókerület!
                       </span>
                       <button (click)="seedDistricts()" [disabled]="seeding()"
                               class="text-[10px] font-black uppercase bg-slate-100 dark:bg-surface-800 px-3 py-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-all disabled:opacity-50">
                         {{ seeding() ? 'Várjon...' : 'Kerületek betöltése' }}
                       </button>
                    </div>
                  </div>

                  <!-- Progress Bar -->
                  <div *ngIf="loadingCand()" class="space-y-2">
                    <div class="flex justify-between text-[10px] font-black uppercase text-slate-400">
                      <span>Importálás folyamatban...</span>
                      <span>{{ importProgress() }}%</span>
                    </div>
                    <div class="h-1.5 w-full bg-slate-100 dark:bg-surface-800 rounded-full overflow-hidden">
                      <div class="h-full bg-blue-600 transition-all duration-300" [style.width.%]="importProgress()"></div>
                    </div>
                  </div>

                  <div class="flex gap-4">
                    <button (click)="processBulkImport()" [disabled]="!bulkJson"
                            class="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 disabled:opacity-50 transition-all">
                      Importálás indítása
                    </button>
                    <button (click)="showBulkImport.set(false)"
                            class="px-6 py-3 bg-slate-100 dark:bg-surface-800 text-slate-600 dark:text-slate-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all">
                      Mégse
                    </button>
                  </div>
                </div>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs border-separate border-spacing-y-2">
                  <thead>
                    <tr class="text-slate-400 font-black uppercase tracking-widest text-[10px]">
                      <th class="px-4 py-2">Név</th>
                      <th class="px-4 py-2 text-center">Megye</th>
                      <th class="px-4 py-2">Választókerület</th>
                      <th class="px-4 py-2">Párt</th>
                      <th class="px-4 py-2 text-right">Művelet</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let c of filteredCandidates()" class="bg-white dark:bg-surface-900 hover:bg-slate-50 dark:hover:bg-surface-800 transition-colors">
                      <td class="px-4 py-3 font-bold border-y border-l border-slate-100 dark:border-slate-800 rounded-l-xl">{{ c.name }}</td>
                      <td class="px-4 py-3 text-center">
                        <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-surface-800 text-[10px] font-bold text-slate-500">
                          {{ getConstCounty(c.constituency_id) }}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-slate-500 font-medium italic">{{ getConstName(c.constituency_id) }}</td>
                      <td class="px-4 py-3">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-black border" [style.color]="c.party_color || '#3B82F6'" [style.border-color]="(c.party_color || '#3B82F6') + '40'">
                          {{ c.party_name || 'Független' }}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-right border-y border-r border-slate-100 dark:border-slate-800 rounded-r-xl">
                        <button (click)="removeCandidate(c.id)" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all">
                          <i class="pi pi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
           </div>
        </div>

        <!-- Footer / Save -->
        <div class="flex gap-4">
          <button (click)="save()" [disabled]="saving()"
                  class="flex-1 px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-blue-600/30">
            <i *ngIf="saving()" class="pi pi-spin pi-spinner mr-2"></i>
            {{ saving() ? 'Mentés...' : (editing() ? 'Szimuláció frissítése' : 'Szimuláció létrehozása') }}
          </button>
          <a routerLink="/admin/simulations"
             class="px-8 py-4 bg-slate-100 dark:bg-surface-800 text-slate-700 dark:text-slate-300 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-slate-200 dark:hover:bg-surface-700 transition-all text-center">
            Mégse
          </a>
        </div>

        <p *ngIf="errorMsg()" class="text-red-500 font-bold text-sm text-center">{{ errorMsg() }}</p>

      </div>
    </div>
  `
})
export class SimulationCreateComponent implements OnInit {
  private simService = inject(SimulationService);
  private constService = inject(ConstituencyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  editing = signal(false);
  saving = signal(false);
  errorMsg = signal('');
  editId = '';
  activeTab = signal<'basic' | 'questions' | 'candidates'>('basic');
  
  questions: DraftQuestion[] = [];
  constituencies: Constituency[] = [];
  candidates: SimulationCandidate[] = [];

  form: any = {
    title_hu: '',
    title_en: '',
    description_hu: '',
    description_en: '',
    type: 'PARLIAMENTARY',
    allow_anonymous: false,
    show_results_before_close: true,
    use_constituencies: false,
    election_year: 2026,
    constituency_type: 'PARLIAMENTARY',
    questions: []
  };

  loadingCand = signal(false);
  seeding = signal(false);
  importProgress = signal(0);
  showBulkImport = signal(false);
  bulkJson = '';
  searchCand = '';

  newCand: any = {
    name: '',
    party_name: '',
    party_color: '#3B82F6',
    constituency_id: null,
    ballot_type: 'CONSTITUENCY'
  };

  ngOnInit() {
    this.editId = this.route.snapshot.paramMap.get('id') || '';
    this.loadConstituencies();

    if (this.editId) {
      this.editing.set(true);
      this.simService.getSimulation(this.editId).subscribe(sim => {
        this.form = {
          ...this.form,
          ...sim,
          questions: sim.questions // ensures we don't drop fields
        };
        this.questions = sim.questions.map(q => ({
          question_hu: q.question_hu,
          question_en: q.question_en,
          type: q.type,
          options: (q.options as any[]).map(o => ({ id: o.id, label_hu: o.label_hu, label_en: o.label_en, color: o.color || '#3B82F6' })),
          order_index: q.order_index,
          is_required: q.is_required,
          allow_multiple: q.allow_multiple,
        }));
        if (sim.use_constituencies) {
          this.loadCandidates();
        }
      });
    }
  }

  loadConstituencies() {
    this.constService.getConstituencies().subscribe(data => {
      this.constituencies = data;
    });
  }

  seedDistricts() {
    this.seeding.set(true);
    this.constService.seedConstituencies().subscribe({
      next: () => {
        this.loadConstituencies();
        this.seeding.set(false);
      },
      error: () => this.seeding.set(false)
    });
  }

  loadCandidates() {
    this.constService.getCandidates(this.editId).subscribe(data => {
      this.candidates = data;
    });
  }

  getConstName(id: string | null): string {
    if (!id) return 'Országos Lista';
    const c = this.constituencies.find(x => x.id === id);
    return c ? `${c.name_hu}` : 'Ismeretlen';
  }

  getConstCounty(id: string | null): string {
    if (!id) return '-';
    const c = this.constituencies.find(x => x.id === id);
    return c ? c.county || '' : '';
  }

  filteredCandidates() {
    if (!this.searchCand) return this.candidates;
    const q = this.searchCand.toLowerCase();
    return this.candidates.filter(c => 
      c.name.toLowerCase().includes(q) || 
      (c.party_name || '').toLowerCase().includes(q) ||
      (this.getConstName(c.constituency_id).toLowerCase().includes(q))
    );
  }

  loadOgy2022Sample() {
    // Generate sample data for OGY 2022
    const sample = [
      { "name": "Kocsis Máté", "party_name": "Fidesz-KDNP", "party_color": "#FF8300", "constituency_code": "OEVK-006", "ballot_type": "CONSTITUENCY" },
      { "name": "Jámbor András", "party_name": "Szikra / Párbeszéd (Ellenzéki Összefogás)", "party_color": "#00A1DE", "constituency_code": "OEVK-006", "ballot_type": "CONSTITUENCY" },
      { "name": "Csárdi Antal", "party_name": "LMP (Ellenzéki Összefogás)", "party_color": "#78BE20", "constituency_code": "OEVK-001", "ballot_type": "CONSTITUENCY" },
      { "name": "Böröcz László", "party_name": "Fidesz-KDNP", "party_color": "#FF8300", "constituency_code": "OEVK-001", "ballot_type": "CONSTITUENCY" },
      { "name": "Kunhalmi Ágnes", "party_name": "MSZP (Ellenzéki Összefogás)", "party_color": "#E30613", "constituency_code": "OEVK-015", "ballot_type": "CONSTITUENCY" },
      { "name": "Hajdu László", "party_name": "DK (Ellenzéki Összefogás)", "party_color": "#004795", "constituency_code": "OEVK-012", "ballot_type": "CONSTITUENCY" },
      { "name": "Dúró Dóra", "party_name": "Mi Hazánk Mozgalom", "party_color": "#006400", "constituency_code": "OEVK-001", "ballot_type": "CONSTITUENCY" },
      { "name": "Kovács Gergely", "party_name": "Magyar Kétfarkú Kutya Párt", "party_color": "#000000", "constituency_code": "OEVK-003", "ballot_type": "CONSTITUENCY" }
    ];
    this.bulkJson = JSON.stringify(sample, null, 2);
  }

  processBulkImport() {
    try {
      const data = JSON.parse(this.bulkJson);
      if (!Array.isArray(data)) throw new Error('Nem tömb formátum');
      if (!this.editId) throw new Error('Mentsd el a szimulációt mielőtt jelölteket adsz hozzá!');
      
      this.loadingCand.set(true);
      this.importProgress.set(0);

      const requests = data.map(item => {
        let cid = item.constituency_id || null;
        if (!cid && item.constituency_code) {
          const found = this.constituencies.find(c => c.code === item.constituency_code);
          if (found) cid = found.id;
        }

        return this.constService.addCandidate(this.editId, {
          name: item.name,
          party_name: item.party_name || '',
          party_color: item.party_color || '#3B82F6',
          constituency_id: cid,
          ballot_type: item.ballot_type || 'CONSTITUENCY'
        });
      });

      // Use a more reactive way to track progress if needed, but forkJoin is fine for final reload
      let done = 0;
      forkJoin(requests.map(req => req.pipe(
        tap(() => {
          done++;
          this.importProgress.set(Math.round((done / requests.length) * 100));
        })
      ))).subscribe({
        next: () => {
          this.loadCandidates();
          this.showBulkImport.set(false);
          this.bulkJson = '';
          this.loadingCand.set(false);
        },
        error: (err: any) => {
          alert('Hiba az importálás során. Részletek a konzolban.');
          this.loadingCand.set(false);
          console.error(err);
        }
      });
    } catch (e: any) {
      alert('Hiba: ' + e.message);
    }
  }

  submitCandidate() {
    if (!this.editId) { alert('Mentsd el a szimulációt mielőtt jelölteket adsz hozzá!'); return; }
    this.constService.addCandidate(this.editId, this.newCand).subscribe({
      next: () => {
        this.loadCandidates();
        this.newCand.name = '';
        this.newCand.party_name = '';
      }
    });
  }

  removeCandidate(id: string) {
    if (confirm('Biztosan törlöd ezt a jelöltet?')) {
      this.constService.deleteCandidate(this.editId, id).subscribe(() => this.loadCandidates());
    }
  }

  addQuestion() {
    this.questions.push({
      question_hu: '',
      question_en: '',
      type: 'SINGLE_CHOICE',
      options: [],
      order_index: this.questions.length,
      is_required: true,
      allow_multiple: false,
    });
  }

  removeQuestion(idx: number) {
    this.questions.splice(idx, 1);
  }

  addOption(qIdx: number) {
    const q = this.questions[qIdx];
    q.options.push({ id: 'opt_' + Date.now(), label_hu: '', label_en: '', color: '#3B82F6' });
  }

  removeOption(qIdx: number, oIdx: number) {
    this.questions[qIdx].options.splice(oIdx, 1);
  }

  save() {
    if (!this.form.title_hu || !this.form.title_en) {
      this.errorMsg.set('A cím megadása kötelező (mindkét nyelven).');
      return;
    }

    this.saving.set(true);
    this.errorMsg.set('');

    const payload: any = {
      ...this.form,
      questions: this.questions.map((q, i) => ({ ...q, order_index: i }))
    };

    const obs = this.editing()
      ? this.simService.updateSimulation(this.editId, payload)
      : this.simService.createSimulation(payload);

    obs.subscribe({
      next: (res: any) => {
        if (!this.editing()) {
          this.router.navigate(['/admin/simulations', res.id, 'edit']); // Redirect to edit for candidate management
        } else {
          this.router.navigate(['/admin/simulations']);
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.errorMsg.set(err.error?.detail || 'Hiba a mentés során.');
      }
    });
  }
}
