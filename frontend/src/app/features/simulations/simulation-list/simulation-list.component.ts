import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SimulationService, Simulation } from '../simulation.service';

@Component({
  selector: 'app-simulation-list',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslateModule],
  template: `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <!-- Header -->
      <div class="mb-12">
        <div class="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-4">
          <i class="pi pi-chart-bar"></i>
          Szimulációk
        </div>
        <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
          Választási Szimulációk
        </h1>
        <p class="text-slate-500 dark:text-slate-400 font-medium max-w-xl">
          Vegyél részt kérdőív-alapú szimulációkban és figyeld az összesített eredményeket valós időben.
        </p>
      </div>

      <!-- Filter tabs -->
      <div class="flex gap-2 mb-8">
        <button *ngFor="let f of filters"
          (click)="setFilter(f.value)"
          [class]="activeFilter() === f.value
            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
            : 'bg-white dark:bg-surface-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-500'"
          class="px-5 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all">
          {{ f.label }}
        </button>
      </div>

      <!-- Loading -->
      <div *ngIf="loading()" class="grid gap-6 sm:grid-cols-2">
        <div *ngFor="let _ of [1,2,3,4]"
             class="bg-white dark:bg-surface-900 rounded-3xl p-8 animate-pulse border border-slate-100 dark:border-slate-800">
          <div class="h-5 bg-slate-100 dark:bg-surface-800 rounded mb-4 w-1/3"></div>
          <div class="h-7 bg-slate-100 dark:bg-surface-800 rounded mb-2"></div>
          <div class="h-4 bg-slate-100 dark:bg-surface-800 rounded w-2/3"></div>
        </div>
      </div>

      <!-- Empty state -->
      <div *ngIf="!loading() && simulations().length === 0"
           class="text-center py-24 bg-white dark:bg-surface-900 rounded-3xl border border-slate-100 dark:border-slate-800">
        <i class="pi pi-chart-pie text-5xl text-slate-200 dark:text-slate-700 mb-4"></i>
        <p class="text-slate-500 font-bold text-lg">Még nincs aktív szimuláció.</p>
        <p class="text-slate-400 text-sm mt-1">Az admin hamarosan létrehoz egyet.</p>
      </div>

      <!-- Simulation cards -->
      <div *ngIf="!loading() && simulations().length > 0" class="grid gap-6 sm:grid-cols-2">
        <div *ngFor="let sim of simulations()"
             class="bg-white dark:bg-surface-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:shadow-slate-200/60 dark:hover:shadow-none hover:-translate-y-1 transition-all duration-300 group">

          <!-- Top accent -->
          <div [style.background]="typeColor(sim.type)" class="h-1.5"></div>

          <div class="p-8">
            <!-- Type + Status badge -->
            <div class="flex items-center justify-between mb-5">
              <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest"
                    [style.background]="typeColor(sim.type) + '20'"
                    [style.color]="typeColor(sim.type)">
                <i [class]="typeIcon(sim.type)"></i>
                {{ typeLabel(sim.type) }}
              </span>
              <span class="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg"
                    [ngClass]="{
                      'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400': sim.status === 'ACTIVE',
                      'bg-slate-100 text-slate-500 dark:bg-surface-800 dark:text-slate-400': sim.status === 'CLOSED',
                      'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400': sim.status === 'DRAFT'
                    }">
                {{ statusLabel(sim.status) }}
              </span>
            </div>

            <!-- Title -->
            <h2 class="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-2 group-hover:text-blue-600 transition-colors">
              {{ sim.title_hu }}
            </h2>
            <p *ngIf="sim.description_hu" class="text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-2 mb-6">
              {{ sim.description_hu }}
            </p>

            <!-- Stats -->
            <div class="flex items-center gap-6 text-xs text-slate-400 font-bold uppercase tracking-widest mb-6">
              <span class="flex items-center gap-1.5">
                <i class="pi pi-users text-blue-500"></i>
                {{ sim.total_votes }} szavazat
              </span>
              <span class="flex items-center gap-1.5">
                <i class="pi pi-question-circle text-purple-500"></i>
                {{ sim.questions.length }} kérdés
              </span>
              <span *ngIf="sim.ends_at" class="flex items-center gap-1.5">
                <i class="pi pi-clock text-amber-500"></i>
                {{ sim.ends_at | date:'yyyy.MM.dd.' }}
              </span>
            </div>

            <!-- Actions -->
            <div class="flex gap-3">
              <a *ngIf="sim.status === 'ACTIVE'"
                 [routerLink]="['/simulations', sim.id]"
                 class="flex-1 text-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-md shadow-blue-600/30 hover:shadow-blue-600/50">
                Szavazás →
              </a>
              <a [routerLink]="['/simulations', sim.id, 'results']"
                 class="flex-1 text-center px-4 py-2.5 bg-slate-50 dark:bg-surface-800 hover:bg-slate-100 dark:hover:bg-surface-700 text-slate-700 dark:text-slate-300 text-xs font-black uppercase tracking-widest rounded-xl transition-all border border-slate-200 dark:border-slate-700">
                Eredmények
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SimulationListComponent implements OnInit {
  private simService = inject(SimulationService);

  simulations = signal<Simulation[]>([]);
  loading = signal(true);
  activeFilter = signal<string>('');

  filters = [
    { value: '', label: 'Összes' },
    { value: 'ACTIVE', label: 'Aktív' },
    { value: 'CLOSED', label: 'Lezárt' },
    { value: 'DRAFT', label: 'Tervezet' },
  ];

  ngOnInit() { this.load(); }

  setFilter(v: string) {
    this.activeFilter.set(v);
    this.load();
  }

  load() {
    this.loading.set(true);
    this.simService.getSimulations(this.activeFilter() || undefined).subscribe({
      next: (data) => { this.simulations.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  typeColor(type: string): string {
    const map: Record<string, string> = {
      PARLIAMENTARY: '#3B82F6',
      EU: '#6366F1',
      LOCAL: '#10B981',
      REFERENDUM: '#F59E0B',
      CUSTOM: '#8B5CF6',
    };
    return map[type] || '#8B5CF6';
  }

  typeIcon(type: string): string {
    const map: Record<string, string> = {
      PARLIAMENTARY: 'pi pi-building',
      EU: 'pi pi-globe',
      LOCAL: 'pi pi-map-marker',
      REFERENDUM: 'pi pi-check-square',
      CUSTOM: 'pi pi-chart-bar',
    };
    return map[type] || 'pi pi-chart-bar';
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      PARLIAMENTARY: 'Parlamenti',
      EU: 'EU',
      LOCAL: 'Helyi',
      REFERENDUM: 'Népszavazás',
      CUSTOM: 'Egyéb',
    };
    return map[type] || type;
  }

  statusLabel(s: string): string {
    return s === 'ACTIVE' ? 'Aktív' : s === 'CLOSED' ? 'Lezárt' : 'Tervezet';
  }
}
