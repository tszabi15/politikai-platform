import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, TranslateModule, ReactiveFormsModule],
  template: `
    <div class="max-w-6xl mx-auto px-6 py-16">
      <header class="text-center mb-16">
        <h1 class="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight mb-4">
          {{ 'navbar.contact.title' | translate }}
        </h1>
        <p class="text-slate-500 text-lg">{{ 'navbar.contact.get_in_touch' | translate }}</p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <!-- Contact Info -->
        <div class="space-y-8">
          <div class="card-premium p-8 flex items-start gap-6">
            <div class="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 shrink-0">
              <i class="pi pi-map-marker text-xl"></i>
            </div>
            <div>
              <h3 class="font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2">{{ 'navbar.contact.office' | translate }}</h3>
              <p class="text-slate-500 dark:text-slate-400">{{ 'navbar.contact.address' | translate }}</p>
            </div>
          </div>

          <div class="card-premium p-8 flex items-start gap-6">
            <div class="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 shrink-0">
              <i class="pi pi-envelope text-xl"></i>
            </div>
            <div>
              <h3 class="font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2">Email</h3>
              <p class="text-slate-500 dark:text-slate-400">{{ 'navbar.contact.email' | translate }}</p>
            </div>
          </div>

          <div class="card-premium p-8 flex items-start gap-6">
            <div class="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600 shrink-0">
              <i class="pi pi-phone text-xl"></i>
            </div>
            <div>
              <h3 class="font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2">{{ 'navbar.contact.phone' | translate }}</h3>
              <p class="text-slate-500 dark:text-slate-400">{{ 'navbar.contact.phone' | translate }}</p>
            </div>
          </div>
        </div>

        <!-- Contact Form -->
        <div class="card-premium p-8 md:p-12">
          <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{{ 'navbar.contact.form_name' | translate }}</label>
                <input type="text" formControlName="name" class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all">
              </div>
              <div class="space-y-2">
                <label class="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{{ 'navbar.contact.form_email' | translate }}</label>
                <input type="email" formControlName="email" class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all">
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{{ 'navbar.contact.form_subject' | translate }}</label>
              <input type="text" formControlName="subject" class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{{ 'navbar.contact.form_message' | translate }}</label>
              <textarea formControlName="message" rows="5" class="w-full bg-slate-50 dark:bg-surface-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"></textarea>
            </div>
            <button type="submit" [disabled]="contactForm.invalid" class="btn-primary w-full py-4 shadow-blue-600/30">
              {{ 'navbar.contact.form_submit' | translate }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  contactForm: FormGroup;

  constructor() {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      subject: ['', Validators.required],
      message: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.contactForm.valid) {
      console.log('Form Submitted', this.contactForm.value);
      alert('Köszönjük! Üzenetét megkaptuk.');
      this.contactForm.reset();
    }
  }
}
