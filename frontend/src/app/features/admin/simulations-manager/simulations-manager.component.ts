import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SimulationService, Simulation } from '../../simulations/simulation.service';

@Component({
  selector: 'app-simulations-manager',
  standalone: true,
  imports: [CommonModule, RouterLink, ToastModule, ConfirmDialogModule],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-7xl mx-auto px-4 py-8">

      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Szimulációk kezelése
          </h2>
          <p class="text-slate-500 text-sm mt-1">Választási szimulációk létrehozása és kezelése</p>
        </div>
        <a routerLink="/admin/simulations/new"
           class="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-md shadow-blue-600/30">
          + Új szimuláció
        </a>
      </div>

      <!-- Loading -->
      <div *ngIf="loading()" class="space-y-3">
        <div *ngFor="let _ of [1,2,3]" class="bg-white dark:bg-surface-900 rounded-2xl p-6 animate-pulse border border-slate-100 dark:border-slate-800">
          <div class="h-5 bg-slate-100 dark:bg-surface-800 rounded w-1/3 mb-2"></div>
          <div class="h-4 bg-slate-100 dark:bg-surface-800 rounded w-1/4"></div>
        </div>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading() && simulations().length === 0"
           class="text-center py-20 bg-white dark:bg-surface-900 rounded-3xl border border-slate-100 dark:border-slate-800">
        <i class="pi pi-chart-pie text-5xl text-slate-200 dark:text-slate-700 mb-4"></i>
        <p class="text-slate-500 font-bold">Még nincs szimuláció. Hozz létre egyet!</p>
      </div>

      <!-- Table -->
      <div *ngIf="!loading() && simulations().length > 0"
           class="bg-white dark:bg-surface-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-50 dark:bg-surface-800">
            <tr>
              <th class="py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-400 text-left">Cím</th>
              <th class="py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-400 text-center">Típus</th>
              <th class="py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-400 text-center">Állapot</th>
              <th class="py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-400 text-center">Szavazatok</th>
              <th class="py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-400 text-right">Műveletek</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let sim of simulations()" class="border-t border-slate-50 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-surface-800/50 transition-colors">
              <td class="py-4 px-6">
                <div class="font-black text-slate-900 dark:text-white text-sm">{{ sim.title_hu }}</div>
                <div class="text-xs text-slate-400 font-medium mt-0.5">{{ sim.questions.length }} kérdés</div>
              </td>
              <td class="py-4 px-6 text-center">
                <span class="text-xs font-black uppercase tracking-widest text-slate-500">{{ typeLabel(sim.type) }}</span>
              </td>
              <td class="py-4 px-6 text-center">
                <span class="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest"
                      [ngClass]="{
                        'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400': sim.status === 'ACTIVE',
                        'bg-slate-100 text-slate-500 dark:bg-surface-800 dark:text-slate-400': sim.status === 'CLOSED',
                        'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400': sim.status === 'DRAFT'
                      }">
                  {{ sim.status === 'ACTIVE' ? 'Aktív' : sim.status === 'CLOSED' ? 'Lezárt' : 'Tervezet' }}
                </span>
              </td>
              <td class="py-4 px-6 text-center font-black text-blue-600">{{ sim.total_votes }}</td>
              <td class="py-4 px-6 text-right">
                <div class="flex items-center justify-end gap-2">
                  <!-- Activate -->
                  <button *ngIf="sim.status === 'DRAFT'"
                          (click)="setStatus(sim, 'ACTIVE')"
                          class="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-emerald-100 transition-colors">
                    Aktiválás
                  </button>
                  <!-- Close -->
                  <button *ngIf="sim.status === 'ACTIVE'"
                          (click)="setStatus(sim, 'CLOSED')"
                          class="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-amber-100 transition-colors">
                    Lezárás
                  </button>
                  <!-- Reopen -->
                  <button *ngIf="sim.status === 'CLOSED'"
                          (click)="setStatus(sim, 'ACTIVE')"
                          class="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-100 transition-colors">
                    Újranyitás
                  </button>
                  <!-- Edit -->
                  <a [routerLink]="['/admin/simulations', sim.id, 'edit']"
                     class="px-3 py-1.5 bg-slate-100 dark:bg-surface-800 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                    Szerkesztés
                  </a>
                  <!-- Results -->
                  <a [routerLink]="['/simulations', sim.id, 'results']"
                     class="px-3 py-1.5 bg-slate-100 dark:bg-surface-800 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                    Eredmények
                  </a>
                  <!-- Delete -->
                  <button (click)="$event.stopPropagation(); deleteSim(sim)"
                          class="px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-100 transition-colors">
                    Törlés
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SimulationsManagerComponent implements OnInit {
  private simService = inject(SimulationService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  simulations = signal<Simulation[]>([]);
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.simService.getSimulations().subscribe({
      next: (data) => { this.simulations.set(data); this.loading.set(false); },
      error: () => {
        this.loading.set(false);
        this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült betölteni a szimulációkat.' });
      }
    });
  }

  setStatus(sim: Simulation, status: string) {
    this.simService.updateStatus(sim.id, status).subscribe({ 
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Frissítve', detail: 'Állapot sikeresen módosítva.' });
        this.load();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült frissíteni az állapotot.' });
      }
    });
  }

  deleteSim(sim: Simulation) {
    console.log('Simulation delete requested for:', sim.id);
    this.confirmationService.confirm({
      message: `Biztosan törölni szeretnél: "${sim.title_hu}"?`,
      header: 'Szimuláció Törlése',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      acceptLabel: 'Törlés',
      rejectLabel: 'Mégse',
      accept: () => {
        this.simService.deleteSimulation(sim.id).subscribe({ 
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Törölve', detail: 'Szimuláció sikeresen eltávolítva.' });
            this.load();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült törölni a szimulációt.' });
          }
        });
      }
    });
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      PARLIAMENTARY: 'Parlamenti', EU: 'EU', LOCAL: 'Helyi',
      REFERENDUM: 'Népszavazás', CUSTOM: 'Egyéni'
    };
    return map[type] || type;
  }
}
