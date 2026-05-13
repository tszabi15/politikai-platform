import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdSlot {
    id: string;
    company_name: string;
    image_url: string;
    target_url: string;
    position: string;
    is_active: boolean;
    views: number;
    clicks: number;
}

@Injectable({
    providedIn: 'root'
})
export class AdSlotService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/ads`;

    getActiveAds(position: string, limit = 1): Observable<AdSlot[]> {
        return this.http.get<AdSlot[]>(`${this.apiUrl}/active/${position}?limit=${limit}`);
    }

    recordView(adId: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${adId}/view`, {});
    }

    recordClick(adId: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${adId}/click`, {});
    }
}
