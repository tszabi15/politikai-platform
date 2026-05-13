import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from './core/auth/auth.service';

import { ModeratorVoteWidgetComponent } from './shared/components/moderator-vote-widget/moderator-vote-widget.component';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink, RouterLinkActive, TranslateModule, ModeratorVoteWidgetComponent, ToastModule, ConfirmDialogModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  router = inject(Router);
  authService = inject(AuthService);
  translate = inject(TranslateService);
  isDarkMode = signal<boolean>(false);
  isMenuOpen = signal<boolean>(false);

  isLoggedIn = this.authService.isLoggedIn;
  
  get displayName(): string {
    const user = this.authService.currentUser();
    if (user?.first_name || user?.last_name) {
      return `${user.last_name || ''} ${user.first_name || ''}`.trim();
    }
    return user?.username || '';
  }

  get username(): string {
    return this.authService.currentUser()?.username || '';
  }

  get initials(): string {
    const user = this.authService.currentUser();
    if (user?.last_name && user?.first_name) {
      return (user.last_name[0] + user.first_name[0]).toUpperCase();
    }
    return (user?.username || 'U').substring(0, 2).toUpperCase();
  }

  constructor() {
    this.translate.setDefaultLang('hu');
    this.translate.use('hu');

    if (typeof window !== 'undefined') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDarkMode.set(prefersDark);
      this.updateTheme();
    }
  }

  ngOnInit() {
    // Check if token exists and load profile immediately for navbar sync
    if (this.authService.getToken()) {
      this.authService.loadUserProfile().subscribe();
    }
  }

  onSearchSubmit(event: Event, query: string) {
    event.preventDefault();
    if (query.trim()) {
      this.router.navigate(['/politicians'], { queryParams: { q: query } });
    }
  }

  toggleMenu() {
    this.isMenuOpen.update(v => !v);
  }

  isAdmin() {
    return this.authService.currentUser()?.role === 'ADMIN';
  }

  isModeratorOrAdmin() {
    const user = this.authService.currentUser();
    return user?.role === 'MODERATOR' || user?.role === 'ADMIN';
  }

  isPolitician() {
    const user = this.authService.currentUser();
    return user?.role === 'POLITICIAN';
  }

  simulationsVisibleInMobile() {
    return true; // Always visible in mobile for now
  }

  logout() {
    this.authService.logout();
    this.isMenuOpen.set(false);
  }

  switchLang(lang: string) {
    this.translate.use(lang);
    this.isMenuOpen.set(false);
  }

  toggleDarkMode() {
    this.isDarkMode.update((v: boolean) => !v);
    this.updateTheme();
  }

  private updateTheme() {
    if (typeof document !== 'undefined') {
      if (this.isDarkMode()) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }
}
