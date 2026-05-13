import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { PoliticianService, Politician } from '../../politicians/politician.service';
import { PartyService, Party } from '../../parties/party.service';

@Component({
  selector: 'app-politicians-manager',
  standalone: true,
  imports: [CommonModule, TableModule, FormsModule, ReactiveFormsModule, TranslateModule, ConfirmDialogModule, ToastModule],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="bg-white dark:bg-surface-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8">
        <div class="flex justify-between items-center mb-8">
          <div>
            <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {{ 'admin.politicians.title' | translate }}
            </h1>
            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Szerkessze vagy adjon hozzá új politikusokat a rendszerbe.</p>
          </div>
          <button (click)="openAddModal()" 
            class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl text-sm font-black transition-all shadow-lg shadow-blue-500/20 active:scale-95">
            {{ 'admin.politicians.add' | translate }}
          </button>
        </div>
        
        <p-table [value]="politicians()" [tableStyle]="{ 'min-width': '60rem' }" styleClass="p-datatable-sm">
            <ng-template pTemplate="header">
                <tr>
                    <th class="bg-slate-50 dark:bg-surface-800 py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest rounded-tl-xl">Név</th>
                    <th class="bg-slate-50 dark:bg-surface-800 py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Párt / Független</th>
                    <th class="bg-slate-50 dark:bg-surface-800 py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Pontszám</th>
                    <th class="bg-slate-50 dark:bg-surface-800 py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Követők</th>
                    <th class="bg-slate-50 dark:bg-surface-800 py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right rounded-tr-xl">Műveletek</th>
                </tr>
            </ng-template>
            <ng-template pTemplate="body" let-pol>
                <tr class="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-surface-800/50 transition-colors">
                    <td class="py-4 px-6">
                      <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-slate-100 dark:bg-surface-800 overflow-hidden border border-slate-200 dark:border-slate-700">
                          <img *ngIf="pol.photo_url" [src]="pol.photo_url" class="w-full h-full object-cover">
                        </div>
                        <span class="font-bold text-slate-900 dark:text-white">{{ pol.name }}</span>
                      </div>
                    </td>
                    <td class="py-4 px-6 text-sm">
                      <span *ngIf="pol.affiliation_type === 'PARTY_MEMBER'" class="inline-flex items-center gap-2 bg-slate-100 dark:bg-surface-800 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-full font-bold border border-slate-200 dark:border-slate-700">
                        <div class="w-4 h-4 rounded-full overflow-hidden" *ngIf="pol.party?.logo_url">
                          <img [src]="pol.party.logo_url" class="w-full h-full object-cover">
                        </div>
                        {{ pol.party?.abbreviation || 'Párt' }}
                      </span>
                      <span *ngIf="pol.affiliation_type !== 'PARTY_MEMBER'" class="inline-flex bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-full font-bold border border-amber-100 dark:border-amber-900/30">
                        Független
                      </span>
                    </td>
                    <td class="py-4 px-6 text-center font-black text-slate-700 dark:text-slate-300">
                      {{ pol.popularity_score | number:'1.0-1' }}
                    </td>
                    <td class="py-4 px-6 text-center text-slate-500 font-bold">
                      {{ pol.follower_count | number }}
                    </td>
                    <td class="py-4 px-6 text-right">
                        <button (click)="openEditModal(pol)" class="text-blue-600 hover:text-blue-700 font-black text-xs uppercase tracking-widest mr-4 transition-colors">Szerkesztés</button>
                        <button (click)="$event.stopPropagation(); confirmDelete(pol)" class="text-slate-400 hover:text-hungary-red font-black text-xs uppercase tracking-widest transition-colors">Törlés</button>
                    </td>
                </tr>
            </ng-template>
        </p-table>
      </div>
    </div>

    <!-- Edit/Add Modal Overlay -->
    <div *ngIf="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
      <div class="bg-white dark:bg-surface-900 w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-200">
        <div class="p-8">
          <div class="flex justify-between items-center mb-8">
            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {{ editingPolitician ? ('admin.politicians.edit' | translate) : ('admin.politicians.add' | translate) }}
            </h2>
            <button (click)="closeModal()" class="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form [formGroup]="polForm" (ngSubmit)="savePolitician()" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Név</label>
                <input formControlName="name" placeholder="Példa János" 
                  class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold">
              </div>
              <div class="space-y-2">
                <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Slug (URL azonosító)</label>
                <input formControlName="slug" placeholder="pelda-janos" 
                  class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold">
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Fotó URL</label>
              <input formControlName="photo_url" placeholder="https://example.com/photo.jpg" 
                class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold">
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Típus</label>
                <select formControlName="affiliation_type"
                  class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold">
                  <option value="INDEPENDENT">Független</option>
                  <option value="PARTY_MEMBER">Párttag</option>
                </select>
              </div>
              <div class="space-y-2" *ngIf="polForm.get('affiliation_type')?.value === 'PARTY_MEMBER'">
                <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Párt</label>
                <select formControlName="party_id"
                  class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold">
                  <option [value]="null">Válassz pártot...</option>
                  <option *ngFor="let party of parties()" [value]="party.id">{{ party.name_hu }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Leírás (HU)</label>
                <textarea formControlName="bio_hu" rows="3"
                  class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold"></textarea>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Leírás (EN)</label>
                <textarea formControlName="bio_en" rows="3"
                  class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all font-bold"></textarea>
              </div>
            </div>

            <div class="flex justify-end gap-4 mt-8">
              <button type="button" (click)="closeModal()" class="px-8 py-4 rounded-2xl text-slate-500 font-black transition-colors hover:bg-slate-50">
                Mégse
              </button>
              <button type="submit" [disabled]="polForm.invalid"
                class="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-10 py-4 rounded-2xl font-black transition-all shadow-xl shadow-slate-900/10 dark:shadow-white/5 active:scale-95 disabled:opacity-50">
                Mentés
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class PoliticiansManagerComponent implements OnInit {
  private politicianService = inject(PoliticianService);
  private partyService = inject(PartyService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  politicians = signal<Politician[]>([]);
  parties = signal<Party[]>([]);

  showModal = false;
  editingPolitician: Politician | null = null;
  polForm: FormGroup;

  constructor() {
    this.polForm = this.fb.group({
      name: ['', Validators.required],
      slug: ['', Validators.required],
      photo_url: [''],
      bio_hu: [''],
      bio_en: [''],
      affiliation_type: ['INDEPENDENT', Validators.required],
      party_id: [null],
      is_active: [true]
    });

    // Handle party_id validation based on affiliation_type
    this.polForm.get('affiliation_type')?.valueChanges.subscribe(val => {
      const partyIdControl = this.polForm.get('party_id');
      if (val === 'INDEPENDENT') {
        partyIdControl?.setValue(null);
        partyIdControl?.clearValidators();
      } else {
        partyIdControl?.setValidators(Validators.required);
      }
      partyIdControl?.updateValueAndValidity();
    });
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.politicianService.getPoliticians(0, 100).subscribe(res => this.politicians.set(res.data));
    this.partyService.getParties().subscribe(res => this.parties.set(res.data));
  }

  openAddModal() {
    this.editingPolitician = null;
    this.polForm.reset({
      affiliation_type: 'INDEPENDENT',
      is_active: true
    });
    this.showModal = true;
  }

  openEditModal(pol: Politician) {
    this.editingPolitician = pol;
    this.polForm.patchValue(pol);
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingPolitician = null;
  }

  savePolitician() {
    if (this.polForm.invalid) return;

    const polData = this.polForm.value;

    if (this.editingPolitician) {
      this.politicianService.updatePolitician(this.editingPolitician.slug, polData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sikeres mentés', detail: 'Politikus adatai frissítve.' });
          this.loadData();
          this.closeModal();
        },
        error: (err) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba történt a szerkesztés során: ' + err.error?.detail })
      });
    } else {
      this.politicianService.createPolitician(polData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sikeres létrehozás', detail: 'Új politikus hozzáadva.' });
          this.loadData();
          this.closeModal();
        },
        error: (err) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba történt a létrehozás során: ' + err.error?.detail })
      });
    }
  }

  confirmDelete(pol: Politician) {
    console.log('Politician delete requested for:', pol.slug);
    if (!pol?.slug) {
      this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'A politikus azonosítója (slug) hiányzik. Frissítse az oldalt és próbálja újra.' });
      return;
    }
    
    this.confirmationService.confirm({
      message: `Biztosan törölni szeretné: "${pol.name}"?`,
      header: 'Politikus Törlése',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      acceptLabel: 'Törlés',
      rejectLabel: 'Mégse',
      accept: () => {
        this.politicianService.deletePolitician(pol.slug).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Törölve', detail: 'Politikus eltávolítva a rendszerből.' });
            this.loadData();
          },
          error: (err) => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba történt a törlés során: ' + (err.error?.detail || 'Ismeretlen hiba') })
        });
      }
    });
  }
}
