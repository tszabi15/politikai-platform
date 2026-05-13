import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuditLog {
    id: string;
    user_id: string;
    action: string;
    target_type: string;
    target_id?: string;
    details?: string;
    created_at: string;
}

export interface ModeratorVote {
  id: string;
  target_moderator_id: string;
  initiated_by: string;
  status: 'PENDING' | 'RESOLVED' | 'CANCELLED';
  votes_for: number;
  votes_against: number;
  starts_at?: string;
  expires_at?: string;
  created_at: string;
  resolved_at?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ModerationService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1`;

    // Admin
    getAuditLogs(skip = 0, limit = 50): Observable<AuditLog[]> {
        return this.http.get<AuditLog[]>(`${this.apiUrl}/admin/audit-logs`, {
            params: { skip, limit }
        });
    }

    getModerators(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/users/moderators`);
    }

    updateUserRole(userId: string, role: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/admin/users/${userId}/role`, {}, {
            params: { role }
        });
    }

    // Moderator
    getRemovalVotes(): Observable<ModeratorVote[]> {
        return this.http.get<ModeratorVote[]>(`${this.apiUrl}/mod/active-votes`);
    }

    initiateRemovalVote(targetModeratorId: string, startsAt?: string, expiresAt?: string): Observable<ModeratorVote> {
        return this.http.post<ModeratorVote>(`${this.apiUrl}/mod/removal-vote`, {
            target_moderator_id: targetModeratorId,
            starts_at: startsAt,
            expires_at: expiresAt
        });
    }

    castModeratorVote(voteId: string, approve: boolean): Observable<ModeratorVote> {
        return this.http.patch<ModeratorVote>(`${this.apiUrl}/mod/removal-vote/${voteId}/cast`, {
            approve
        });
    }

    cancelModeratorVote(voteId: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/mod/removal-vote/${voteId}`);
    }

    resolveModeratorVote(voteId: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/mod/removal-vote/${voteId}/resolve`, {});
    }

    linkPolitician(userId: string, politicianId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/mod/link-politician`, {
            user_id: userId,
            politician_id: politicianId
        });
    }
}
