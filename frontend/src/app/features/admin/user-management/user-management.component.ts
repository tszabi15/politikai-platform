import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { environment } from '../../../../environments/environment';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  is_deleted: boolean;
  language_pref: string;
  created_at: string;
  updated_at: string;
}

const ROLES = ['USER', 'JOURNALIST', 'MODERATOR', 'POLITICIAN', 'ADMIN'];

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule, ConfirmDialogModule],
  template: `
    <p-toast></p-toast>
    <p-confirmDialog appendTo="body"></p-confirmDialog>
    <div class="max-w-7xl mx-auto px-4 py-8">
      <div class="bg-white dark:bg-surface-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8">

        <!-- Header -->
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 class="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Felhasználók Kezelése</h1>
            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Szerepkörök módosítása, fiókok kezelése és törlése.</p>
          </div>
          <!-- Search -->
          <div class="relative w-full md:w-80">
            <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="Keresés felhasználónévre vagy emailre..."
              class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-surface-800 border-none rounded-2xl text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all">
          </div>
        </div>

        <!-- Loading -->
        <div *ngIf="loading()" class="space-y-3">
          <div *ngFor="let i of [1,2,3,4,5]" class="h-16 rounded-2xl bg-slate-100 dark:bg-surface-800 animate-pulse"></div>
        </div>

        <!-- Table -->
        <div *ngIf="!loading()" class="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-slate-50 dark:bg-surface-800">
                <th class="py-4 px-6 text-left text-xs font-black text-slate-400 uppercase tracking-widest">Felhasználó</th>
                <th class="py-4 px-6 text-left text-xs font-black text-slate-400 uppercase tracking-widest">Email</th>
                <th class="py-4 px-6 text-left text-xs font-black text-slate-400 uppercase tracking-widest">Szerepkör</th>
                <th class="py-4 px-6 text-center text-xs font-black text-slate-400 uppercase tracking-widest">Állapot</th>
                <th class="py-4 px-6 text-right text-xs font-black text-slate-400 uppercase tracking-widest">Műveletek</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users()"
                  class="border-t border-slate-50 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-surface-800/50 transition-colors">
                <!-- Username -->
                <td class="py-4 px-6">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-black text-white text-xs shadow-md shadow-blue-500/20">
                      {{ user.username.substring(0,2).toUpperCase() }}
                    </div>
                    <span class="font-bold text-slate-900 dark:text-white">{{ user.username }}</span>
                  </div>
                </td>
                <!-- Email -->
                <td class="py-4 px-6 text-slate-500 dark:text-slate-400 font-medium">{{ user.email }}</td>
                <!-- Role Dropdown -->
                <td class="py-4 px-6">
                  <select
                    [ngModel]="user.role"
                    (ngModelChange)="updateRole(user, $event)"
                    [class]="getRoleBadgeClass(user.role)"
                    class="rounded-xl px-3 py-1.5 text-xs font-black border-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer outline-none transition-all">
                    <option *ngFor="let role of availableRoles" [value]="role">{{ role }}</option>
                  </select>
                </td>
                <!-- Status toggle -->
                <td class="py-4 px-6 text-center">
                  <button (click)="$event.stopPropagation(); toggleStatus(user)"
                          [class]="user.is_active
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/50'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50'"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98]">
                    <span class="w-1.5 h-1.5 rounded-full" [class]="user.is_active ? 'bg-green-500' : 'bg-red-500'"></span>
                    {{ user.is_active ? 'Aktív' : 'Inaktív' }}
                  </button>
                </td>
                <!-- Delete -->
                <td class="py-4 px-6 text-right">
                  <button (click)="$event.stopPropagation(); deleteUser(user)"
                          class="text-slate-400 hover:text-red-500 font-black text-xs uppercase tracking-widest transition-colors">
                    <i class="pi pi-trash mr-1"></i>Törlés
                  </button>
                </td>
              </tr>
              <tr *ngIf="users().length === 0">
                <td colspan="5" class="py-16 text-center text-slate-400 font-bold text-sm">
                  <i class="pi pi-users text-3xl block mb-3 opacity-30"></i>
                  Nincs találat.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination info -->
        <div *ngIf="!loading() && users().length > 0" class="mt-4 text-xs text-slate-400 font-bold">
          {{ users().length }} felhasználó megjelenítve
        </div>
      </div>
    </div>
  `
})
export class UserManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private readonly apiUrl = `${environment.apiUrl}/v1/users`;

  users = signal<AdminUser[]>([]);
  loading = signal<boolean>(true);
  searchQuery = '';
  availableRoles = ROLES;
  private searchTimer: any;

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    const q = this.searchQuery.trim();
    const params: any = { limit: 100 };
    if (q) params.q = q;
    this.http.get<AdminUser[]>(`${this.apiUrl}/admin/all`, { params }).subscribe({
      next: (data: AdminUser[]) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Nem sikerült betölteni a felhasználókat.' });
      }
    });
  }

  onSearchChange() {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadUsers(), 400);
  }

  updateRole(user: AdminUser, newRole: string) {
    this.http.patch<AdminUser>(`${this.apiUrl}/admin/${user.id}/role`, { role: newRole }).subscribe({
      next: (updated: AdminUser) => {
        this.users.update(list => list.map(u => u.id === user.id ? updated : u));
        this.messageService.add({ severity: 'success', summary: 'Frissítve', detail: `${user.username} szerepköre: ${newRole}` });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba történt a szerepkör módosítása során.' })
    });
  }

  toggleStatus(user: AdminUser) {
    const newStatus = !user.is_active;
    this.http.patch<AdminUser>(`${this.apiUrl}/admin/${user.id}/status`, { is_active: newStatus }).subscribe({
      next: (updated: AdminUser) => {
        this.users.update(list => list.map(u => u.id === user.id ? updated : u));
        this.messageService.add({ severity: 'info', summary: 'Státusz módosítva', detail: `${user.username} fiókja: ${newStatus ? 'Aktiválva' : 'Deaktiválva'}` });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Hiba történt az állapot módosítása során.' })
    });
  }

  deleteUser(user: AdminUser) {
    console.log('User delete requested for:', user.id);
    this.confirmationService.confirm({
      message: `Biztosan törölni szeretné a(z) "${user.username}" fiókját? Ez visszavonhatatlan.`,
      header: 'Felhasználó Törlése',
      icon: 'pi pi-trash',
      acceptButtonStyleClass: 'p-button-danger',
      acceptLabel: 'Törlés',
      rejectLabel: 'Mégse',
      accept: () => {
        this.http.delete(`${this.apiUrl}/admin/${user.id}`).subscribe({
          next: () => {
            this.users.update(list => list.filter(u => u.id !== user.id));
            this.messageService.add({ severity: 'success', summary: 'Törölve', detail: `${user.username} fiókja törölve.` });
          },
          error: (err: any) => {
            const msg = err.error?.detail || err.message || 'Ismeretlen hiba';
            this.messageService.add({ severity: 'error', summary: 'Hiba', detail: 'Sikertelen törlés: ' + msg });
          }
        });
      }
    });
  }

  getRoleBadgeClass(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
      MODERATOR: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
      JOURNALIST: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
      POLITICIAN: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
      USER: 'bg-slate-100 dark:bg-surface-800 text-slate-600 dark:text-slate-400',
    };
    return map[role] || map['USER'];
  }
}
