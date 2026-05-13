import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { PartyService, Party } from '../party.service';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-parties-list',
    standalone: true,
    imports: [CommonModule, TranslateModule, RouterLink, FormsModule],
    templateUrl: './parties-list.component.html',
})
export class PartiesListComponent implements OnInit {
    partyService = inject(PartyService);
    translate = inject(TranslateService);

    parties = signal<Party[]>([]);
    loading = signal<boolean>(true);
    searchQuery = signal<string>('');
    sortBy = signal<string>('name_asc');
    private searchTimeout: any;

    ngOnInit() {
        this.loadParties();
        this.translate.onLangChange.subscribe(() => this.loadParties());
    }

    loadParties() {
        this.loading.set(true);
        const lang = this.translate.currentLang || 'hu';
        this.partyService.getParties(0, 50, lang, this.searchQuery(), this.sortBy()).subscribe({
            next: (res) => {
                this.parties.set(res.data);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    onSearch(event: Event) {
        const value = (event.target as HTMLInputElement).value;
        this.searchQuery.set(value);
        if (this.searchTimeout) clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => this.loadParties(), 500);
    }

    onSortChange() {
        this.loadParties();
    }
}
