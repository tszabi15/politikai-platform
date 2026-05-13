import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { PartyService, Party } from '../../parties/party.service';

@Component({
  selector: 'app-parties-manager',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    InputTextareaModule,
    ReactiveFormsModule,
    ToastModule,
    ConfirmDialogModule
  ],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-7xl mx-auto px-4 py-8">
    <div class="bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 p-8">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-xl font-bold text-slate-800 dark:text-white">Pártok Kezelése</h3>
        <button pButton label="Új Párt Hozzáadása" icon="pi pi-plus" 
                class="p-button-primary rounded-lg text-sm font-semibold"
                (click)="openNew()"></button>
      </div>
      
      <p-table [value]="parties()" [tableStyle]="{ 'min-width': '50rem' }" 
               styleClass="p-datatable-sm p-datatable-striped" [rows]="10" [paginator]="true">
          <ng-template pTemplate="header">
              <tr>
                  <th>Rövidítés</th>
                  <th>Név (HU)</th>
                  <th>Alapítva</th>
                  <th>Státusz</th>
                  <th>Műveletek</th>
              </tr>
          </ng-template>
          <ng-template pTemplate="body" let-p>
              <tr>
                  <td class="font-bold">{{ p.abbreviation }}</td>
                  <td>{{ p.name_hu }}</td>
                  <td>{{ p.founded_year }}</td>
                  <td>
                    <span [class]="p.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                          class="px-2 py-1 rounded text-xs font-semibold">
                      {{ p.is_active ? 'Aktív' : 'Inaktív' }}
                    </span>
                  </td>
                  <td>
                      <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm mr-2" (click)="editParty(p)"></button>
                      <button pButton icon="pi pi-trash" 
                              class="p-button-text p-button-sm p-button-danger" 
                              (click)="$event.stopPropagation(); deleteParty(p)"></button>
                  </td>
              </tr>
          </ng-template>
      </p-table>
    </div>

    <!-- Edit/Create Dialog -->
    <p-dialog [(visible)]="partyDialog" [style]="{width: '450px'}" 
              [header]="party()?.id ? 'Párt Szerkesztése' : 'Új Párt'" 
              [modal]="true" styleClass="p-fluid">
        <ng-template pTemplate="content">
            <form [formGroup]="partyForm" class="space-y-4 pt-4">
                <div class="field">
                    <label for="name_hu" class="block text-sm font-bold mb-1">Név (Magyar)</label>
                    <input type="text" pInputText id="name_hu" formControlName="name_hu" required autofocus />
                </div>
                <div class="field">
                    <label for="name_en" class="block text-sm font-bold mb-1">Name (English)</label>
                    <input type="text" pInputText id="name_en" formControlName="name_en" required />
                </div>
                <div class="field">
                    <label for="abbreviation" class="block text-sm font-bold mb-1">Rövidítés</label>
                    <input type="text" pInputText id="abbreviation" formControlName="abbreviation" required />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="field">
                        <label for="founded_year" class="block text-sm font-bold mb-1">Alapítás éve</label>
                        <p-inputNumber id="founded_year" formControlName="founded_year" [useGrouping]="false"></p-inputNumber>
                    </div>
                    <div class="field">
                        <label for="color_hex" class="block text-sm font-bold mb-1">Szín (HEX)</label>
                        <input type="text" pInputText id="color_hex" formControlName="color_hex" placeholder="#000000" />
                    </div>
                </div>
                <div class="field">
                    <label for="logo_url" class="block text-sm font-bold mb-1">Logo URL</label>
                    <input type="text" pInputText id="logo_url" formControlName="logo_url" />
                </div>
                <div class="field">
                    <label for="website_url" class="block text-sm font-bold mb-1">Weboldal URL</label>
                    <input type="text" pInputText id="website_url" formControlName="website_url" />
                </div>
                <div class="field">
                    <label for="description_hu" class="block text-sm font-bold mb-1">Leírás (Magyar)</label>
                    <textarea id="description_hu" pInputTextarea formControlName="description_hu" required rows="3"></textarea>
                </div>
                <div class="field">
                  <label for="description_en" class="block text-sm font-bold mb-1">Description (English)</label>
                  <textarea id="description_en" pInputTextarea formControlName="description_en" rows="3"></textarea>
              </div>
            </form>
        </ng-template>

        <ng-template pTemplate="footer">
            <button pButton label="Mégse" icon="pi pi-times" class="p-button-text" (click)="hideDialog()"></button>
            <button pButton label="Mentés" icon="pi pi-check" class="p-button-text" 
                    [disabled]="partyForm.invalid" (click)="saveParty()"></button>
        </ng-template>
    </p-dialog>
  `
})
export class PartiesManagerComponent implements OnInit {
  private partyService = inject(PartyService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  parties = signal<Party[]>([]);
  party = signal<Party | null>(null);
  partyDialog = false;
  partyForm: FormGroup;

  constructor() {
    this.partyForm = this.fb.group({
      name_hu: ['', Validators.required],
      name_en: ['', Validators.required],
      abbreviation: ['', Validators.required],
      logo_url: [''],
      color_hex: ['#3b82f6'],
      description_hu: ['', Validators.required],
      description_en: [''],
      founded_year: [new Date().getFullYear()],
      website_url: [''],
      is_active: [true]
    });
  }

  ngOnInit() {
    this.loadParties();
  }

  loadParties() {
    this.partyService.getParties().subscribe(res => this.parties.set(res.data));
  }

  openNew() {
    this.party.set(null);
    this.partyForm.reset({
      is_active: true,
      color_hex: '#3b82f6',
      founded_year: new Date().getFullYear()
    });
    this.partyDialog = true;
  }

  editParty(party: Party) {
    this.party.set(party);
    this.partyForm.patchValue(party);
    this.partyDialog = true;
  }

  deleteParty(party: Party) {
    console.log('Party deactivation requested for:', party.id);
    this.confirmationService.confirm({
      message: `Biztosan ${party.is_active ? 'DEAKTIVÁLNI' : 'AKTIVÁLNI'} szeretné a(z) ${party.abbreviation} pártot?`,
      header: 'Párt Törlése',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      acceptLabel: 'Deaktiválás',
      rejectLabel: 'Mégse',
      accept: () => {
        this.partyService.deactivateParty(party.slug).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: 'Párt deaktiválva', life: 3000 });
            this.loadParties();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült deaktiválni a pártot', life: 3000 });
          }
        });
      }
    });
  }

  hideDialog() {
    this.partyDialog = false;
  }

  saveParty() {
    if (this.partyForm.invalid) return;

    const partyData = { ...this.partyForm.value };

    // Generate slug if not present (only for new parties usually, but let's ensure it's there)
    if (!partyData.slug) {
      partyData.slug = partyData.name_hu
        .toLowerCase()
        .replace(/ /g, '-')
        .replace(/[^\w-]+/g, '');
    }

    const currentParty = this.party();

    if (currentParty) {
      this.partyService.updateParty(currentParty.slug, partyData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: 'Párt frissítve', life: 3000 });
          this.loadParties();
          this.partyDialog = false;
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült frissíteni a pártot', life: 3000 });
        }
      });
    } else {
      this.partyService.createParty(partyData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Sikeres', detail: 'Párt létrehozva', life: 3000 });
          this.loadParties();
          this.partyDialog = false;
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült létrehozni a pártot', life: 3000 });
        }
      });
    }
  }
}
