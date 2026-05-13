import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface VoteStats {
    session_id: string;
    total_votes: number;
    stats: { vote: string; count: number }[];
}

@Injectable({
    providedIn: 'root'
})
export class PromiseVoteService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/vote-sessions`;

    castVote(sessionId: string, promiseId: string, vote: 'KEPT' | 'BROKEN' | 'PARTIAL'): Observable<any> {
        return this.http.post(`${this.apiUrl}/${sessionId}/vote`, {
            promise_id: promiseId,
            vote_session_id: sessionId,
            vote: vote
        });
    }

    getStats(sessionId: string): Observable<VoteStats> {
        return this.http.get<VoteStats>(`${this.apiUrl}/${sessionId}/stats`);
    }

    startSession(promiseId: string): Observable<any> {
        return this.http.post(this.apiUrl, {
            promise_id: promiseId
        });
    }

    closeSession(sessionId: string, result?: string, autoCalculate: boolean = true): Observable<any> {
        const params: any = { auto_calculate: autoCalculate };
        if (result) params.result = result;

        return this.http.patch(`${this.apiUrl}/${sessionId}/close`, null, { params });
    }

    restartSession(sessionId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/${sessionId}/restart`, {});
    }

    updateSessionResult(sessionId: string, result: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${sessionId}/result-override`, null, {
            params: { result }
        });
    }
}
