import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { PoliticianService, Politician } from '../politician.service';
import { AdBannerComponent } from '../../../shared/components/ad-banner/ad-banner.component';
import { PartyService, Party } from '../../parties/party.service';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-politicians-list',
    standalone: true,
    imports: [CommonModule, TranslateModule, RouterLink, RouterLinkActive, AdBannerComponent, FormsModule],
    templateUrl: './politicians-list.component.html',
})
export class PoliticiansListComponent implements OnInit {
    route = inject(ActivatedRoute);
    politicianService = inject(PoliticianService);
    partyService = inject(PartyService);
    translate = inject(TranslateService);

    politicians = signal<Politician[]>([]);
    parties = signal<Party[]>([]);
    loading = signal<boolean>(true);
    searchQuery = signal<string>('');
    sortBy = signal<string>('popularity_desc');
    partyId = signal<string>('');
    private searchTimeout: any;

    ngOnInit() {
        this.loadParties();
        this.route.queryParams.subscribe((params: any) => {
            if (params['q']) this.searchQuery.set(params['q']);
            if (params['sort']) this.sortBy.set(params['sort']);
            if (params['party_id']) this.partyId.set(params['party_id']);
            this.loadPoliticians();
        });

        this.translate.onLangChange.subscribe(() => this.loadPoliticians());
    }

    loadParties() {
        this.partyService.getParties().subscribe(res => {
            this.parties.set(res.data);
        });
    }

    onSearch(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        this.searchQuery.set(value);

        // Debounce search
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }
        this.searchTimeout = setTimeout(() => {
            this.loadPoliticians();
        }, 500);
    }

    loadPoliticians() {
        this.loading.set(true);
        const lang = this.translate.currentLang || 'hu';
        this.politicianService.getPoliticians(
            0, 50, lang,
            this.searchQuery(),
            this.sortBy(),
            this.partyId()
        ).subscribe({
            next: (res) => {
                this.politicians.set(res.data);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    onFilterChange() {
        this.loadPoliticians();
    }
}
