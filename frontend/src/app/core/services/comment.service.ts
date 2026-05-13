import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PolitikaiComment {
    id: string;
    user_id: string;
    username?: string;
    author_first_name?: string;
    author_last_name?: string;
    target_type: 'NEWS' | 'OPINION' | 'PROMISE' | 'POLITICIAN' | 'PARTY';
    target_id: string;
    parent_id?: string;
    content: string;
    likes_count: number;
    dislikes_count: number;
    user_reaction?: 'LIKE' | 'DISLIKE' | null;
    is_deleted: boolean;
    deleted_by?: string;
    created_at: string;
    replies?: PolitikaiComment[];
}

export interface CommentCreate {
    target_type: 'NEWS' | 'OPINION' | 'PROMISE' | 'POLITICIAN' | 'PARTY';
    target_id: string;
    content: string;
    parent_id?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CommentService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/comments`;

    getComments(targetType: string, targetId: string, skip = 0, limit = 100, parentId?: string): Observable<PolitikaiComment[]> {
        let url = `${this.apiUrl}/${targetType}/${targetId}?skip=${skip}&limit=${limit}`;
        if (parentId) url += `&parent_id=${parentId}`;
        return this.http.get<PolitikaiComment[]>(url);
    }

    createComment(comment: CommentCreate): Observable<PolitikaiComment> {
        return this.http.post<PolitikaiComment>(this.apiUrl, comment);
    }

    reactToComment(commentId: string, reaction: 'LIKE' | 'DISLIKE'): Observable<any> {
        return this.http.post(`${this.apiUrl}/${commentId}/react`, { reaction });
    }

    deleteComment(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
