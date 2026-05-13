import { Component, Input, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdSlot, AdSlotService } from '../../../core/services/ad-slot.service';
import { Subscription, delay, of } from 'rxjs';

@Component({
    selector: 'app-ad-banner',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div *ngIf="ad()" 
         class="relative overflow-hidden rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md group cursor-pointer"
         [ngClass]="getStyleForPosition()"
         (click)="onAdClick()">
      
      <!-- Ad Badge -->
      <div class="absolute top-2 right-2 z-10 px-2 py-0.5 rounded bg-black/50 backdrop-blur-md text-[10px] font-bold text-white uppercase tracking-wider">
        Hirdetés
      </div>

      <!-- Image -->
      <img [src]="ad()?.image_url" 
           [alt]="ad()?.company_name" 
           class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
      
      <!-- Gradient overlay -->
      <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
      
      <!-- Company Name on Hover -->
      <div class="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none text-white text-sm font-semibold truncate">
        {{ ad()?.company_name }}
      </div>
    </div>
  `
})
export class AdBannerComponent implements OnInit, OnDestroy {
    @Input() position: 'SIDEBAR' | 'INLINE' | 'HEADER' = 'INLINE';

    adService = inject(AdSlotService);
    ad = signal<AdSlot | null>(null);

    private sub?: Subscription;

    ngOnInit() {
        this.loadAd();
    }

    loadAd() {
        this.sub = this.adService.getActiveAds(this.position, 1).subscribe({
            next: (ads) => {
                if (ads && ads.length > 0) {
                    this.ad.set(ads[0]);
                    // Record view in the background
                    setTimeout(() => {
                        this.adService.recordView(ads[0].id).subscribe();
                    }, 1000); // 1s viewport duration simulated
                }
            },
            error: (err) => console.error('Failed to load ad', err)
        });
    }

    onAdClick() {
        const currentAd = this.ad();
        if (currentAd) {
            this.adService.recordClick(currentAd.id).subscribe();
            window.open(currentAd.target_url, '_blank');
        }
    }

    getStyleForPosition(): string {
        switch (this.position) {
            case 'HEADER':
                return 'w-full h-24 md:h-32 mb-6';
            case 'SIDEBAR':
                return 'w-full aspect-[4/5] md:aspect-[3/4] mb-6';
            case 'INLINE':
            default:
                return 'w-full aspect-video my-8';
        }
    }

    ngOnDestroy() {
        if (this.sub) {
            this.sub.unsubscribe();
        }
    }
}
