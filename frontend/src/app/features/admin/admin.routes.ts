import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent)
            },
            {
                path: 'parties',
                loadComponent: () => import('./parties-manager/parties-manager.component').then(m => m.PartiesManagerComponent)
            },
            {
                path: 'politicians',
                loadComponent: () => import('./politicians-manager/politicians-manager.component').then(m => m.PoliticiansManagerComponent)
            },
            {
                path: 'content',
                loadComponent: () => import('./content-manager/content-manager.component').then(m => m.AdminContentManagerComponent)
            },
            {
                path: 'users',
                loadComponent: () => import('./user-management/user-management.component').then(m => m.UserManagementComponent)
            },
            {
                path: 'moderators',
                loadComponent: () => import('./moderators/moderator-list.component').then(m => m.ModeratorListComponent)
            },
            {
                path: 'simulations',
                loadComponent: () => import('./simulations-manager/simulations-manager.component').then(m => m.SimulationsManagerComponent)
            },
            {
                path: 'simulations/new',
                loadComponent: () => import('../simulations/simulation-create/simulation-create.component').then(m => m.SimulationCreateComponent)
            },
            {
                path: 'simulations/:id/edit',
                loadComponent: () => import('../simulations/simulation-create/simulation-create.component').then(m => m.SimulationCreateComponent)
            },
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            }
        ]
    }
];
