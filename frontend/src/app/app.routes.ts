import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
    {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES),
        canActivate: [roleGuard(['ADMIN'])]
    },
    {
        path: 'politicians',
        loadComponent: () => import('./features/politicians/politicians-list/politicians-list.component').then(m => m.PoliticiansListComponent)
    },
    {
        path: 'politicians/:slug',
        loadComponent: () => import('./features/politicians/politician-details/politician-details.component').then(m => m.PoliticianDetailsComponent)
    },
    {
        path: 'parties',
        loadComponent: () => import('./features/parties/parties-list/parties-list.component').then(m => m.PartiesListComponent)
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'leaderboard',
        loadComponent: () => import('./features/leaderboard/leaderboard.component').then(m => m.LeaderboardComponent)
    },
    {
        path: 'news',
        loadComponent: () => import('./features/news/news-list/news-list.component').then(m => m.NewsListComponent)
    },
    {
        path: 'news/:id',
        loadComponent: () => import('./features/news/news-detail/news-detail.component').then(m => m.NewsDetailComponent)
    },
    {
        path: 'posts',
        loadComponent: () => import('./features/opinions/opinions-list/opinions-list.component').then(m => m.PostsListComponent)
    },
    {
        path: 'posts/:id',
        loadComponent: () => import('./features/opinions/post-detail/post-detail.component').then(m => m.PostDetailComponent)
    },
    {
        path: 'opinions',
        redirectTo: 'posts',
        pathMatch: 'full'
    },
    {
        path: 'simulations',
        loadComponent: () => import('./features/simulations/simulation-list/simulation-list.component').then(m => m.SimulationListComponent)
    },
    {
        path: 'simulations/:id',
        loadComponent: () => import('./features/simulations/simulation-detail/simulation-detail.component').then(m => m.SimulationDetailComponent)
    },
    {
        path: 'simulations/:id/results',
        loadComponent: () => import('./features/simulations/simulation-results/simulation-results.component').then(m => m.SimulationResultsComponent)
    },
    {
        path: 'moderator',
        loadComponent: () => import('./features/moderator/moderator-dashboard.component').then(m => m.ModeratorDashboardComponent),
        canActivate: [roleGuard(['ADMIN', 'MODERATOR'])]
    },
    {
        path: 'settings',
        loadComponent: () => import('./features/users/account-settings/account-settings.component').then(m => m.AccountSettingsComponent),
        canActivate: [authGuard]
    },
    {
        path: 'politician-dashboard',
        loadComponent: () => import('./features/politicians/politician-dashboard/politician-dashboard.component').then(m => m.PoliticianDashboardComponent),
        canActivate: [roleGuard(['POLITICIAN', 'ADMIN'])]
    },
    {
        path: 'donate',
        loadComponent: () => import('./features/donations/donate/donate.component').then(m => m.DonateComponent),
        canActivate: [authGuard]
    },
    {
        path: 'donate/success',
        loadComponent: () => import('./features/donations/donate-success/donate-success.component').then(m => m.DonateSuccessComponent),
        canActivate: [authGuard]
    },
    {
        path: 'donate/cancel',
        loadComponent: () => import('./features/donations/donate-cancel/donate-cancel.component').then(m => m.DonateCancelComponent),
        canActivate: [authGuard]
    },
    {
        path: 'about',
        loadComponent: () => import('./features/static/about/about.component').then(m => m.AboutComponent)
    },
    {
        path: 'privacy',
        loadComponent: () => import('./features/static/privacy/privacy.component').then(m => m.PrivacyComponent)
    },
    {
        path: 'contact',
        loadComponent: () => import('./features/static/contact/contact.component').then(m => m.ContactComponent)
    },
    {
        path: 'parties/:slug',
        loadComponent: () => import('./features/parties/party-details/party-details.component').then(m => m.PartyDetailsComponent)
    },
    {
        path: '',
        redirectTo: 'politicians',
        pathMatch: 'full'
    }
];
