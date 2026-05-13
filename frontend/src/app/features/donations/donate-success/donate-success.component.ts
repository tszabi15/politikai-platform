import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-donate-success',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    template: `
    <div class="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div class="w-24 h-24 rounded-full bg-hungary-green/20 text-hungary-green flex items-center justify-center mb-8 animate-bounce">
        <i class="pi pi-check-circle text-5xl"></i>
      </div>
      
      <h1 class="text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Köszönjük a támogatást!</h1>
      <p class="text-xl text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-12">
        A tranzakció sikeres volt. Hozzájárulásod segít a platform függetlenségének megőrzésében.
      </p>
      
      <div class="flex flex-col sm:flex-row gap-4">
        <a routerLink="/" class="btn-primary py-4 px-10 shadow-blue-500/20">Vissza a főoldalra</a>
        <a routerLink="/politicians" class="px-10 py-4 rounded-2xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Politikusok böngészése</a>
      </div>
    </div>
  `
})
export class DonateSuccessComponent implements OnInit {
    private route = inject(ActivatedRoute);

    ngOnInit() {
        const sessionId = this.route.snapshot.queryParamMap.get('session_id');
        console.log('Donation success! Session:', sessionId);
        // In a real app, we might poll the backend to confirm the donation status
    }
}
