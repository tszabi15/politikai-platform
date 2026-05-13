import { Component } from '@angular/core';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    template: `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold">3</div>
        <div>
          <p class="text-sm font-medium text-slate-500">Total Parties</p>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">10</div>
        <div>
          <p class="text-sm font-medium text-slate-500">Politicians tracked</p>
        </div>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-center gap-4">
        <div class="w-12 h-12 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-xl font-bold">15</div>
        <div>
          <p class="text-sm font-medium text-slate-500">Promises recorded</p>
        </div>
      </div>
    </div>
    
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-8 text-center text-slate-500">
      <h3 class="text-lg font-medium text-slate-900 mb-2">Welcome to the Platform Administration</h3>
      <p>Use the sidebar to manage core entities.</p>
    </div>
  `
})
export class DashboardComponent { }
