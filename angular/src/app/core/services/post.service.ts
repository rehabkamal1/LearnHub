import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { StudentPost, TeacherProposal, Subject, PostComment } from '../models/post.model';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/posts`;

  postsList = signal<StudentPost[]>([]);
  subjectsList = signal<Subject[]>([]);
  savedPostsList = signal<StudentPost[]>([]);
  isLoading = signal<boolean>(false);
  hasMorePages = signal<boolean>(true);
  currentPage = signal<number>(1);

  constructor() {
    this.fetchSubjects().subscribe();
    this.fetchPosts().subscribe();
    // Smart poll posts every 60 seconds only when tab is active to eliminate slowness
    setInterval(() => {
      if (document.visibilityState === 'visible' && !this.isLoading()) {
        this.fetchPosts().subscribe();
      }
    }, 60000);
  }

  fetchSubjects(): Observable<Subject[]> {
    return this.http.get<Subject[]>(`${environment.apiUrl}/subjects`).pipe(
      tap(subjects => {
        if (Array.isArray(subjects)) {
          this.subjectsList.set(subjects);
        }
      }),
      catchError(() => of([]))
    );
  }

  fetchPosts(paramsObj: any = {}, page: number = 1, append: boolean = false): Observable<any> {
    this.isLoading.set(true);
    let params = new HttpParams().set('page', page.toString()).set('per_page', '10');

    const currentUser = this.authService.currentUser();
    if (currentUser?.id) {
      params = params.set('user_id', currentUser.id);
    }

    if (paramsObj.search) params = params.set('search', paramsObj.search);
    if (paramsObj.postType && paramsObj.postType !== 'all') params = params.set('post_type', paramsObj.postType);
    if (paramsObj.subjectId) params = params.set('subject_id', paramsObj.subjectId);
    if (paramsObj.gradeLevel) params = params.set('education_level', paramsObj.gradeLevel);
    if (paramsObj.myPostsOnly && currentUser?.id) params = params.set('user_id_only', currentUser.id);

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      tap(res => {
        const rawList = res?.data ? res.data : (Array.isArray(res) ? res : []);
        const meta = res?.meta;

        if (append) {
          this.postsList.update(current => [...current, ...rawList]);
        } else {
          this.postsList.set(rawList);
        }

        this.currentPage.set(page);
        this.hasMorePages.set(meta ? meta.current_page < meta.last_page : rawList.length >= 10);
        this.isLoading.set(false);
      }),
      catchError(err => {
        console.error('Error fetching posts:', err);
        this.isLoading.set(false);
        return of({ data: [] });
      })
    );
  }

  getPosts(): StudentPost[] {
    const list = this.postsList();
    return Array.isArray(list) ? list : [];
  }

  getPostById(id: string) {
    return this.getPosts().find(p => p.id === id);
  }

  createPost(postData: any): Observable<any> {
    const currentUser = this.authService.currentUser();
    const payload = {
      userId: currentUser?.id || '1',
      postType: postData.postType || 'student_request',
      title: postData.title || postData.subject || 'طلب درس جديد',
      subjectId: postData.subjectId || null,
      gradeLevel: postData.gradeLevel || 'المرحلة الدراسية',
      budget: postData.budget || postData.budgetPerSession || null,
      preferredDays: postData.preferredDays || [],
      description: postData.description || postData.additionalDetails || ('محتاج مدرس لمادة ' + (postData.subject || 'التخصص')),
      imageUrl: postData.imageUrl || null
    };

    return this.http.post<any>(this.apiUrl, payload).pipe(
      tap(() => this.fetchPosts().subscribe())
    );
  }


  toggleLike(postId: string): Observable<any> {
    const currentUser = this.authService.currentUser();
    const cleanId = postId.replace('pst_', '');
    return this.http.post<any>(`${environment.apiUrl}/posts/${cleanId}/like`, {
      userId: currentUser?.id || 'usr_1'
    }).pipe(
      tap(res => {
        if (res?.success) {
          this.postsList.update(list => list.map(p => {
            if (p.id === postId || p.id === cleanId) {
              return {
                ...p,
                isLiked: res.liked,
                likesCount: res.likesCount
              };
            }
            return p;
          }));
        }
      })
    );
  }

  toggleSave(postId: string): Observable<any> {
    const currentUser = this.authService.currentUser();
    const cleanId = postId.replace('pst_', '');
    return this.http.post<any>(`${environment.apiUrl}/posts/${cleanId}/save`, {
      userId: currentUser?.id || 'usr_1'
    }).pipe(
      tap(res => {
        if (res?.success) {
          this.postsList.update(list => list.map(p => {
            if (p.id === postId || p.id === cleanId) {
              return { ...p, isSaved: res.saved };
            }
            return p;
          }));
        }
      })
    );
  }

  fetchSavedPosts(): Observable<StudentPost[]> {
    const currentUser = this.authService.currentUser();
    const params = new HttpParams().set('user_id', currentUser?.id || '');
    return this.http.get<any>(`${environment.apiUrl}/saved-posts`, { params }).pipe(
      tap(res => {
        const list = res?.data ? res.data : (Array.isArray(res) ? res : []);
        this.savedPostsList.set(list);
      }),
      catchError(() => of([]))
    );
  }

  fetchComments(postId: string): Observable<PostComment[]> {
    const cleanId = postId.replace('pst_', '');
    return this.http.get<any>(`${environment.apiUrl}/posts/${cleanId}/comments`).pipe(
      tap(res => {
        return res?.data ? res.data : (Array.isArray(res) ? res : []);
      }),
      catchError(() => of([]))
    );
  }

  addComment(postId: string, commentText: string): Observable<any> {
    const currentUser = this.authService.currentUser();
    const cleanId = postId.replace('pst_', '');
    return this.http.post<any>(`${environment.apiUrl}/posts/${cleanId}/comments`, {
      userId: currentUser?.id || 'usr_1',
      comment: commentText
    }).pipe(
      tap(res => {
        if (res?.success) {
          this.postsList.update(list => list.map(p => {
            if (p.id === postId || p.id === cleanId) {
              return { ...p, commentsCount: p.commentsCount + 1 };
            }
            return p;
          }));
        }
      })
    );
  }

  // Proposal methods
  fetchProposals(postId: string): Observable<TeacherProposal[]> {
    const cleanId = postId.replace('pst_', '');
    return this.http.get<TeacherProposal[]>(`${environment.apiUrl}/proposals`, { params: { postId: cleanId } }).pipe(
      catchError(() => of([]))
    );
  }

  fetchTeacherProposals(teacherId: string): Observable<TeacherProposal[]> {
    return this.http.get<TeacherProposal[]>(`${environment.apiUrl}/proposals`, { params: { teacherId } }).pipe(
      catchError(() => of([]))
    );
  }

  submitProposal(postId: string, proposal: Omit<TeacherProposal, 'id' | 'postId' | 'status' | 'createdAt'>): Observable<any> {
    const cleanId = postId.replace('pst_', '');
    return this.http.post<any>(`${environment.apiUrl}/proposals`, { postId: cleanId, ...proposal }).pipe(
      tap(() => this.fetchPosts().subscribe())
    );
  }

  acceptProposal(proposalId: string): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/proposals/accept`, { proposalId }).pipe(
      tap(() => this.fetchPosts().subscribe())
    );
  }
}
