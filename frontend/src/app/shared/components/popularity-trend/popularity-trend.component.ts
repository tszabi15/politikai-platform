import { Component, Input, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PopularitySnapshot {
  date: string;
  popularity_score: number;
}

@Component({
  selector: 'app-popularity-trend',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full h-48 group">
      <svg class="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
        <!-- Background Grid Lines -->
        <line x1="0" y1="25" x2="100" y2="25" class="stroke-slate-100 dark:stroke-surface-800" stroke-width="0.5" />
        <line x1="0" y1="50" x2="100" y2="50" class="stroke-slate-100 dark:stroke-surface-800" stroke-width="0.5" />
        <line x1="0" y1="75" x2="100" y2="75" class="stroke-slate-100 dark:stroke-surface-800" stroke-width="0.5" />
        
        <!-- The Curve -->
        <path [attr.d]="pathData()" 
              fill="none" 
              class="stroke-blue-600 dark:stroke-blue-400" 
              stroke-width="3" 
              stroke-linecap="round" 
              stroke-linejoin="round" />
        
        <!-- Gradient Fill -->
        <path [attr.d]="areaData()" 
              [attr.fill]="'url(#graphGradient)'" 
              class="opacity-10 dark:opacity-20" />

        <defs>
          <linearGradient id="graphGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#3b82f6" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- Data Points (only a few for clean look) -->
        <ng-container *ngFor="let p of points(); let isLast = last">
          <circle *ngIf="isLast"
                  [attr.cx]="p.x" [attr.cy]="p.y" r="4" 
                  class="fill-white dark:fill-surface-900 stroke-blue-600 dark:stroke-blue-400" 
                  stroke-width="2" />
        </ng-container>
      </svg>
      
      <!-- Tooltip / Last Value Overlay -->
      <div *ngIf="history.length > 0" 
           class="absolute top-0 right-0 glass px-3 py-1.5 rounded-xl border-blue-500/20 shadow-lg pointer-events-none transform translate-y-[-50%]">
        <span class="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-tighter mr-2">Trend</span>
        <span class="text-sm font-black text-slate-900 dark:text-white">
          {{ history[0].popularity_score | number:'1.1-1' }}%
        </span>
      </div>
    </div>
  `
})
export class PopularityTrendComponent {
  @Input() history: PopularitySnapshot[] = [];

  points = computed(() => {
    if (!this.history || this.history.length < 2) return [];

    // Reverse history to show left-to-right chronological order
    const sorted = [...this.history].reverse();
    const count = sorted.length;
    const min = 0;
    const max = 100;

    return sorted.map((s, i) => ({
      x: (i / (count - 1)) * 100,
      y: 100 - ((s.popularity_score - min) / (max - min)) * 100
    }));
  });

  pathData = computed(() => {
    const pts = this.points();
    if (pts.length < 2) return '';

    let d = `M ${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const cp1x = (pts[i].x + pts[i + 1].x) / 2;
      d += ` Q ${cp1x},${pts[i].y} ${pts[i + 1].x},${pts[i + 1].y}`;
    }
    return d;
  });

  areaData = computed(() => {
    const path = this.pathData();
    if (!path) return '';
    const pts = this.points();
    return `${path} V 100 H ${pts[0].x} Z`;
  });

  ngOnInit() { }
}
