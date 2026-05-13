import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="max-w-4xl mx-auto px-6 py-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header class="text-center mb-16">
        <h1 class="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
          {{ 'navbar.about.title' | translate }}
        </h1>
        <p class="text-xl text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest">
          {{ 'navbar.about.subtitle' | translate }}
        </p>
      </header>

      <section class="card-premium p-8 md:p-12 mb-12">
        <h2 class="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3">
          <span class="w-1.5 h-6 bg-blue-600 rounded-full"></span>
          {{ 'navbar.about.mission_title' | translate }}
        </h2>
        <p class="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {{ 'navbar.about.mission_text' | translate }}
        </p>
      </section>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="card-premium p-8 text-center border-b-4 border-blue-500">
          <i class="pi pi-comments text-3xl text-blue-500 mb-6"></i>
          <h3 class="font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tighter">{{ 'navbar.about.value_1_title' | translate }}</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ 'navbar.about.value_1_text' | translate }}</p>
        </div>
        <div class="card-premium p-8 text-center border-b-4 border-hungary-green">
          <i class="pi pi-shield text-3xl text-hungary-green mb-6"></i>
          <h3 class="font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tighter">{{ 'navbar.about.value_2_title' | translate }}</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ 'navbar.about.value_2_text' | translate }}</p>
        </div>
        <div class="card-premium p-8 text-center border-b-4 border-hungary-red">
          <i class="pi pi-users text-3xl text-hungary-red mb-6"></i>
          <h3 class="font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tighter">{{ 'navbar.about.value_3_title' | translate }}</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ 'navbar.about.value_3_text' | translate }}</p>
        </div>
      </div>
    </div>
  `
})
export class AboutComponent { }
