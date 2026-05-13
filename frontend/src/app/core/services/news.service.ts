import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface NewsArticle {
    id: string;
    title_hu: string;
    title_en: string;
    content_hu: string;
    content_en: string;
    author_id: string;
    username?: string;
    author_first_name?: string;
    author_last_name?: string;
    external_url?: string;
    type: 'ORIGINAL' | 'LINKED';
    is_published: boolean;
    views: number;
    created_at: string;
    updated_at: string;
}

@Injectable({
    providedIn: 'root'
})
export class NewsService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/v1/news`;

    getNewsArticles(skip = 0, limit = 20, q?: string): Observable<NewsArticle[]> {
        const params: any = { skip, limit };
        if (q) params.q = q;
        return this.http.get<any>(`${this.apiUrl}/`, { params })
            .pipe(
                map((response: any) => response.data || response)
            );
    }

    getNewsArticle(id: string): Observable<NewsArticle> {
        return this.http.get<NewsArticle>(`${this.apiUrl}/${id}`);
    }

    createNewsArticle(article: Partial<NewsArticle>): Observable<NewsArticle> {
        return this.http.post<NewsArticle>(`${this.apiUrl}/`, article);
    }

    deleteNewsArticle(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
