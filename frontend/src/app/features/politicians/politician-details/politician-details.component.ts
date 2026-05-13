import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { PoliticianService, Politician } from '../politician.service';
import { PromiseService, Promise } from '../promise.service';
import { PromiseCardComponent } from '../promise-card/promise-card.component';
import { PopularityTrendComponent, PopularitySnapshot } from '../../../shared/components/popularity-trend/popularity-trend.component';
import { AuthService } from '../../../core/auth/auth.service';
import { PromiseVoteService } from '../../../core/services/promise-vote.service';
import { CommentSectionComponent } from '../../../shared/components/comment-section/comment-section.component';
import { PolitikaiComment } from '../../../core/services/comment.service';

@Component({
    selector: 'app-politician-details',
    standalone: true,
    imports: [CommonModule, TranslateModule, RouterLink, PromiseCardComponent, PopularityTrendComponent, CommentSectionComponent],
    templateUrl: './politician-details.component.html',
})
export class PoliticianDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private politicianService = inject(PoliticianService);
    private promiseService = inject(PromiseService);
    private voteService = inject(PromiseVoteService);
    private authService = inject(AuthService);
    translate = inject(TranslateService);

    politician = signal<Politician | null>(null);
    promises = signal<Promise[]>([]);
    snapshots = signal<PopularitySnapshot[]>([]);
    myReaction = signal<string | null>(null);
    isFollowing = signal<boolean>(false);
    loading = signal<boolean>(true);
    isLoggedIn = this.authService.isLoggedIn;
    currentUser = this.authService.currentUser;

    ngOnInit() {
        this.route.params.subscribe(params => {
            if (params['slug']) {
                this.loadPolitician(params['slug']);
            }
        });

        this.translate.onLangChange.subscribe(() => {
            const slug = this.route.snapshot.params['slug'];
            if (slug) this.loadPolitician(slug);
        });
    }

    loadPolitician(slug: string) {
        this.loading.set(true);
        const lang = this.translate.currentLang || 'hu';
        this.politicianService.getPoliticianBySlug(slug, lang).subscribe({
            next: (data) => {
                this.politician.set(data);
                this.isFollowing.set(data.is_followed); // Sync follow status
                this.loading.set(false);
                this.loadPromises(data.id);
                this.loadSnapshots(data.id);
                if (this.isLoggedIn()) {
                    this.loadMyReaction(data.id);
                }
            },
            error: () => this.loading.set(false)
        });
    }

    loadPromises(id: string) {
        this.promiseService.getPromisesByPolitician(id).subscribe({
            next: (res) => this.promises.set(res.data)
        });
    }

    loadSnapshots(id: string) {
        this.politicianService.getPopularityHistory(id).subscribe({
            next: (res) => this.snapshots.set(res.data)
        });
    }

    loadMyReaction(id: string) {
        this.politicianService.getMyReaction(id).subscribe({
            next: (res) => this.myReaction.set(res.reaction)
        });
    }

    toggleFollow() {
        const pol = this.politician();
        if (!pol || !this.isLoggedIn()) return;

        const isFollowing = this.isFollowing();
        this.isFollowing.set(!isFollowing);

        // Optimistic update
        const updatedPol = { ...pol, follower_count: pol.follower_count + (isFollowing ? -1 : 1) };
        this.politician.set(updatedPol);

        if (isFollowing) {
            this.politicianService.unfollowPolitician(pol.id).subscribe({
                error: () => {
                    this.isFollowing.set(true);
                    this.politician.set(pol);
                }
            });
        } else {
            this.politicianService.followPolitician(pol.id).subscribe({
                error: () => {
                    this.isFollowing.set(false);
                    this.politician.set(pol);
                }
            });
        }
    }

    handleReact(type: 'LIKE' | 'DISLIKE') {
        const pol = this.politician();
        if (!pol || !this.isLoggedIn()) return;

        const oldReaction = this.myReaction();
        const updatedPol = { ...pol };

        if (oldReaction === type) {
            // Remove reaction
            this.myReaction.set(null);
            if (type === 'LIKE') updatedPol.like_count--;
            else updatedPol.dislike_count--;

            this.politician.set(updatedPol);
            this.politicianService.deleteReaction(pol.id).subscribe({
                error: () => {
                    this.myReaction.set(oldReaction);
                    this.politician.set(pol);
                }
            });
        } else {
            // Add or Change reaction
            this.myReaction.set(type);
            if (oldReaction === 'LIKE') updatedPol.like_count--;
            if (oldReaction === 'DISLIKE') updatedPol.dislike_count--;

            if (type === 'LIKE') updatedPol.like_count++;
            if (type === 'DISLIKE') updatedPol.dislike_count++;

            this.politician.set(updatedPol);
            this.politicianService.reactToPolitician(pol.id, type).subscribe({
                error: () => {
                    this.myReaction.set(oldReaction);
                    this.politician.set(pol);
                }
            });
        }
    }

    isAdmin() {
        return this.authService.currentUser()?.role === 'ADMIN';
    }

    startVote(promiseId: string) {
        this.voteService.startSession(promiseId).subscribe({
            next: () => {
                const pol = this.politician();
                if (pol) this.loadPromises(pol.id);
                alert('Szavazás sikeresen elindítva!');
            },
            error: (err) => alert(err.error?.detail || 'Hiba a szavazás indításakor.')
        });
    }

    restartVote(sessionId: string) {
        if (!confirm('Biztosan újraindítja a szavazást? Az eddigi szavazatok elvesznek.')) return;

        this.voteService.restartSession(sessionId).subscribe({
            next: () => {
                const pol = this.politician();
                if (pol) this.loadPromises(pol.id);
                alert('Szavazás sikeresen újraindítva!');
            },
            error: (err) => alert(err.error?.detail || 'Hiba az újraindításkor.')
        });
    }

    changeResult(sessionId: string, result: string) {
        this.voteService.updateSessionResult(sessionId, result).subscribe({
            next: () => {
                const pol = this.politician();
                if (pol) this.loadPromises(pol.id);
                alert('Eredmény sikeresen módosítva!');
            },
            error: (err) => alert(err.error?.detail || 'Hiba a módosításkor.')
        });
    }

    closeVote(sessionId: string) {
        this.voteService.closeSession(sessionId).subscribe({
            next: () => {
                const pol = this.politician();
                if (pol) this.loadPromises(pol.id);
                alert('Szavazás sikeresen lezárva!');
            },
            error: (err) => alert(err.error?.detail || 'Hiba a szavazás lezárásakor.')
        });
    }
}
