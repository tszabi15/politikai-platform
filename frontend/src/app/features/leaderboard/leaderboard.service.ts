import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Politician } from '../politicians/politician.service';

@Injectable({
    providedIn: 'root'
})
export class LeaderboardService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/leaderboard`;

    getMostPopular(limit = 10): Observable<Politician[]> {
        return this.http.get<Politician[]>(`${this.apiUrl}/most-popular?limit=${limit}`);
    }

    getTrending(limit = 10): Observable<Politician[]> {
        return this.http.get<Politician[]>(`${this.apiUrl}/trending?limit=${limit}`);
    }

    getMostLiked(limit = 10): Observable<Politician[]> {
        return this.http.get<Politician[]>(`${this.apiUrl}/most-liked?limit=${limit}`);
    }

    getMostFollowed(limit = 10): Observable<Politician[]> {
        return this.http.get<Politician[]>(`${this.apiUrl}/most-followed?limit=${limit}`);
    }
}
