import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-donate-cancel',
    standalone: true,
    imports: [RouterLink, TranslateModule],
    template: `
    <div class="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div class="w-24 h-24 rounded-full bg-hungary-red/10 text-hungary-red flex items-center justify-center mb-8">
        <i class="pi pi-times-circle text-5xl"></i>
      </div>
      
      <h1 class="text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Megszakított folyamat</h1>
      <p class="text-xl text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-12">
        A támogatási folyamat megszakadt. Ha bármilyen technikai problémát tapasztaltál, kérjük vedd fel velünk a kapcsolatot.
      </p>
      
      <div class="flex flex-col sm:flex-row gap-4">
        <a routerLink="/donate" class="btn-primary py-4 px-10 shadow-blue-500/20">Újra megpróbálom</a>
        <a routerLink="/" class="px-10 py-4 rounded-2xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Mégse</a>
      </div>
    </div>
  `
})
export class DonateCancelComponent { }
