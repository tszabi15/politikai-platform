import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface VoteSession {
    id: string;
    promise_id: string;
    started_by: string;
    is_active: boolean;
    result?: string;
    started_at: string;
    ended_at?: string;
}

export interface Promise {
    id: string;
    politician_id: string;
    title_hu: string;
    title_en: string;
    description_hu: string;
    description_en: string;
    category: string;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'ACTIVE';
    created_at: string;
    updated_at: string;
    active_session?: VoteSession;
}

export interface PromiseListResponse {
    data: Promise[];
    meta: any;
}

@Injectable({
    providedIn: 'root'
})
export class PromiseService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/promises`;

    getPromisesByPolitician(politicianId: string, skip = 0, limit = 20, lang = 'hu'): Observable<PromiseListResponse> {
        return this.http.get<PromiseListResponse>(`${this.apiUrl}/politician/${politicianId}?skip=${skip}&limit=${limit}&lang=${lang}`);
    }

    getPromise(id: string, lang = 'hu'): Observable<Promise> {
        return this.http.get<Promise>(`${this.apiUrl}/${id}?lang=${lang}`);
    }
}
