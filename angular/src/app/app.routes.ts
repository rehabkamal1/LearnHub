import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';


export const routes: Routes = [
  // Public Pages Layout
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout/public-layout.component').then(m => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'teachers',
        loadComponent: () => import('./features/public/teachers-list/teachers-list.component').then(m => m.TeachersListComponent)
      },
      {
        path: 'teachers/:id',
        loadComponent: () => import('./features/public/teacher-detail/teacher-detail.component').then(m => m.TeacherDetailComponent)
      },
      {
        path: 'auth/login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'auth/register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      }
    ]
  },

  // Student Dashboard Pages
  {
    path: 'student',
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/student/dashboard/dashboard.component').then(m => m.StudentDashboardComponent)
      },
      {
        path: 'community',
        loadComponent: () => import('./features/community/pages/community-feed/community-feed.component').then(m => m.CommunityFeedComponent)
      },
      {
        path: 'saved-posts',
        loadComponent: () => import('./features/community/pages/saved-posts/saved-posts.component').then(m => m.SavedPostsComponent)
      },
      {
        path: 'posts/create',
        loadComponent: () => import('./features/student/create-post/create-post.component').then(m => m.StudentCreatePostComponent)
      },
      {
        path: 'posts',
        loadComponent: () => import('./features/student/my-posts/my-posts.component').then(m => m.StudentMyPostsComponent)
      },
      {
        path: 'sessions',
        loadComponent: () => import('./features/student/sessions/sessions.component').then(m => m.StudentSessionsComponent)
      },
      {
        path: 'favorites',
        loadComponent: () => import('./features/student/favorites/favorites.component').then(m => m.StudentFavoritesComponent)
      },
      {
        path: 'messages',
        loadComponent: () => import('./features/chat/chat.component').then(m => m.ChatComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'teachers',
        loadComponent: () => import('./features/public/teachers-list/teachers-list.component').then(m => m.TeachersListComponent)
      },
      {
        path: 'teachers/:id',
        loadComponent: () => import('./features/public/teacher-detail/teacher-detail.component').then(m => m.TeacherDetailComponent)
      }
    ]
  },

  // Teacher Dashboard Pages
  {
    path: 'teacher',
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/teacher/dashboard/dashboard.component').then(m => m.TeacherDashboardComponent)
      },
      {
        path: 'community',
        loadComponent: () => import('./features/community/pages/community-feed/community-feed.component').then(m => m.CommunityFeedComponent)
      },
      {
        path: 'saved-posts',
        loadComponent: () => import('./features/community/pages/saved-posts/saved-posts.component').then(m => m.SavedPostsComponent)
      },
      {
        path: 'session-setup',
        loadComponent: () => import('./features/teacher/session-setup/session-setup.component').then(m => m.TeacherSessionSetupComponent)
      },
      {
        path: 'proposals',
        loadComponent: () => import('./features/teacher/proposals/proposals.component').then(m => m.TeacherProposalsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/teacher/profile/profile.component').then(m => m.TeacherProfileComponent)
      },
      {
        path: 'reviews',
        loadComponent: () => import('./features/teacher/reviews/reviews.component').then(m => m.TeacherReviewsComponent)
      },
      {
        path: 'messages',
        loadComponent: () => import('./features/chat/chat.component').then(m => m.ChatComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'teachers',
        loadComponent: () => import('./features/public/teachers-list/teachers-list.component').then(m => m.TeachersListComponent)
      },
      {
        path: 'teachers/:id',
        loadComponent: () => import('./features/public/teacher-detail/teacher-detail.component').then(m => m.TeacherDetailComponent)
      }
    ]
  },

  // Parent Dashboard Pages
  {
    path: 'parent',
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/parent/dashboard/parent-dashboard.component').then(m => m.ParentDashboardComponent)
      },
      {
        path: 'sessions',
        loadComponent: () => import('./features/student/sessions/sessions.component').then(m => m.StudentSessionsComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'teachers',
        loadComponent: () => import('./features/public/teachers-list/teachers-list.component').then(m => m.TeachersListComponent)
      },
      {
        path: 'teachers/:id',
        loadComponent: () => import('./features/public/teacher-detail/teacher-detail.component').then(m => m.TeacherDetailComponent)
      }
    ]
  },

  // Admin Dashboard Pages
  {
    path: 'admin',
    loadComponent: () => import('./layouts/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/pages/overview/overview.component').then(m => m.AdminOverviewComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./features/admin/pages/users/users.component').then(m => m.AdminUsersComponent)
      },
      {
        path: 'teachers',
        loadComponent: () => import('./features/admin/pages/teachers/teachers.component').then(m => m.AdminTeachersComponent)
      },
      {
        path: 'teachers/verification',
        loadComponent: () => import('./features/admin/pages/teachers/teachers.component').then(m => m.AdminTeachersComponent)
      },
      {
        path: 'sessions',
        loadComponent: () => import('./features/admin/pages/sessions/sessions.component').then(m => m.AdminSessionsComponent)
      },
      {
        path: 'posts',
        loadComponent: () => import('./features/admin/pages/posts/posts.component').then(m => m.AdminPostsComponent)
      },
      {
        path: 'ads',
        loadComponent: () => import('./features/admin/pages/ads/ads.component').then(m => m.AdminAdsComponent)
      },
      {
        path: 'messages',
        loadComponent: () => import('./features/chat/chat.component').then(m => m.ChatComponent)
      },
      {
        path: 'notifications',
        loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent)
      },
      {
        path: 'teachers/:id',
        loadComponent: () => import('./features/public/teacher-detail/teacher-detail.component').then(m => m.TeacherDetailComponent)
      }
    ]
  },

  // Direct Shortcuts
  {
    path: 'messages',
    redirectTo: 'student/messages',
    pathMatch: 'full'
  },
  {
    path: 'notifications',
    redirectTo: 'student/notifications',
    pathMatch: 'full'
  },
  {
    path: 'favorites',
    redirectTo: 'student/favorites',
    pathMatch: 'full'
  },
  {
    path: 'posts/create',
    redirectTo: 'student/posts/create',
    pathMatch: 'full'
  },

  // Wildcard Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
