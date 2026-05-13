import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="max-w-4xl mx-auto px-6 py-16 animate-in fade-in duration-700">
      <h1 class="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
        {{ 'navbar.privacy.title' | translate }}
      </h1>
      <p class="text-slate-400 text-sm font-medium mb-12">{{ 'navbar.privacy.last_updated' | translate }}</p>

      <div class="card-premium p-8 md:p-12 space-y-12">
        <p class="text-lg text-slate-600 dark:text-slate-400 italic border-l-4 border-blue-500 pl-6">
          {{ 'navbar.privacy.intro' | translate }}
        </p>

        <section>
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-widest">
            {{ 'navbar.privacy.section_1_title' | translate }}
          </h2>
          <p class="text-slate-600 dark:text-slate-400 leading-relaxed">
            {{ 'navbar.privacy.section_1_text' | translate }}
          </p>
        </section>

        <section>
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-widest">
            {{ 'navbar.privacy.section_2_title' | translate }}
          </h2>
          <p class="text-slate-600 dark:text-slate-400 leading-relaxed">
            {{ 'navbar.privacy.section_2_text' | translate }}
          </p>
        </section>

        <section>
          <h2 class="text-xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-widest">
            {{ 'navbar.privacy.section_3_title' | translate }}
          </h2>
          <p class="text-slate-600 dark:text-slate-400 leading-relaxed">
            {{ 'navbar.privacy.section_3_text' | translate }}
          </p>
        </section>
      </div>
    </div>
  `
})
export class PrivacyComponent { }
