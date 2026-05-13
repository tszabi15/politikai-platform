import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Party } from '../parties/party.service';

export interface Politician {
    id: string;
    name: string;
    photo_url?: string;
    bio_hu?: string;
    bio_en?: string;
    is_active: boolean;
    affiliation_type: string;
    party_id?: string;
    slug: string;
    verified_user_id?: string;
    popularity_score: number;
    follower_count: number;
    like_count: number;
    dislike_count: number;
    is_followed: boolean;
    party?: Party;
}

export interface PoliticianListResponse {
    data: Politician[];
    meta: any;
}

@Injectable({
    providedIn: 'root'
})
export class PoliticianService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/politicians`;

    getPoliticians(
        skip = 0,
        limit = 20,
        lang = 'hu',
        q?: string,
        sort?: string,
        partyId?: string
    ): Observable<PoliticianListResponse> {
        let params = `?skip=${skip}&limit=${limit}&lang=${lang}`;
        if (q) params += `&q=${encodeURIComponent(q)}`;
        if (sort) params += `&sort=${sort}`;
        if (partyId) params += `&party_id=${partyId}`;
        return this.http.get<PoliticianListResponse>(`${this.apiUrl}${params}`);
    }

    getPoliticianBySlug(slug: string, lang = 'hu'): Observable<Politician> {
        return this.http.get<Politician>(`${this.apiUrl}/${slug}?lang=${lang}`);
    }

    followPolitician(id: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/follow`, {});
    }

    unfollowPolitician(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}/follow`);
    }

    reactToPolitician(id: string, reaction: 'LIKE' | 'DISLIKE'): Observable<any> {
        return this.http.post(`${this.apiUrl}/${id}/react`, { reaction });
    }

    deleteReaction(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}/react`);
    }

    getMyReaction(id: string): Observable<{ reaction: string | null }> {
        return this.http.get<{ reaction: string | null }>(`${this.apiUrl}/${id}/reaction`);
    }

    getPopularityHistory(id: string, days = 30): Observable<{ data: any[] }> {
        return this.http.get<{ data: any[] }>(`${this.apiUrl}/${id}/popularity-history?days=${days}`);
    }

    createPolitician(pol: Partial<Politician>): Observable<Politician> {
        return this.http.post<Politician>(this.apiUrl, pol);
    }

    updatePolitician(slug: string, pol: Partial<Politician>): Observable<Politician> {
        return this.http.put<Politician>(`${this.apiUrl}/${slug}`, pol);
    }

    deletePolitician(slug: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${slug}`);
    }
}
