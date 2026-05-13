import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PoliticianListResponse } from '../politicians/politician.service';

export interface Party {
    id: string;
    name_hu: string;
    name_en: string;
    abbreviation: string;
    logo_url?: string;
    color_hex?: string;
    description_hu?: string;
    description_en?: string;
    founded_year?: number;
    is_active: boolean;
    website_url?: string;
    slug: string;
    member_count?: number;
}

export interface PartyListResponse {
    data: Party[];
    meta: any;
}

@Injectable({
    providedIn: 'root'
})
export class PartyService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/parties`;

    getParties(skip = 0, limit = 50, lang = 'hu', q?: string, sort?: string): Observable<PartyListResponse> {
        let params = `?skip=${skip}&limit=${limit}&lang=${lang}`;
        if (q) params += `&q=${encodeURIComponent(q)}`;
        if (sort) params += `&sort=${sort}`;
        return this.http.get<PartyListResponse>(`${this.apiUrl}${params}`);
    }

    getPartyBySlug(slug: string, lang = 'hu'): Observable<Party> {
        return this.http.get<Party>(`${this.apiUrl}/${slug}?lang=${lang}`);
    }

    createParty(party: Partial<Party>): Observable<Party> {
        return this.http.post<Party>(this.apiUrl, party);
    }

    updateParty(slug: string, party: Partial<Party>): Observable<Party> {
        return this.http.put<Party>(`${this.apiUrl}/${slug}`, party);
    }

    deactivateParty(slug: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${slug}`);
    }

    getPartyPoliticians(partyId: string, skip = 0, limit = 20): Observable<PoliticianListResponse> {
        return this.http.get<PoliticianListResponse>(`${environment.apiUrl}/v1/politicians?party_id=${partyId}&skip=${skip}&limit=${limit}`);
    }
}
