import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PolitikaiPost {
    id: string;
    user_id: string;
    username?: string;
    author_first_name?: string;
    author_last_name?: string;
    title: string;
    content: string;
    likes: number;
    dislikes: number;
    user_reaction?: 'LIKE' | 'DISLIKE' | null;
    created_at: string;
    is_deleted?: boolean;
}

export interface PostCreate {
    title: string;
    content: string;
}

@Injectable({
    providedIn: 'root'
})
export class OpinionService { // Keep class name for now to avoid breaking too many imports at once, or rename carefully. 
    // Actually, I'll rename it to PostService.
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/opinions`;

    getPosts(skip = 0, limit = 20): Observable<PolitikaiPost[]> {
        return this.http.get<PolitikaiPost[]>(`${this.apiUrl}/?skip=${skip}&limit=${limit}`);
    }

    getPost(id: string): Observable<PolitikaiPost> {
        return this.http.get<PolitikaiPost>(`${this.apiUrl}/${id}`);
    }

    createPost(post: PostCreate): Observable<PolitikaiPost> {
        return this.http.post<PolitikaiPost>(this.apiUrl, post);
    }

    reactToPost(id: string, reaction: 'LIKE' | 'DISLIKE'): Observable<PolitikaiPost> {
        return this.http.post<PolitikaiPost>(`${this.apiUrl}/${id}/react`, { reaction });
    }

    deletePost(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
