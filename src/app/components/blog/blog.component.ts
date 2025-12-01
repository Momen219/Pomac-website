import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { map, switchMap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';
import { AppService } from 'src/app/app.service';
import { environment } from 'src/environments/environment';

declare var AOS: any;

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.scss'],
})
export class BlogComponent implements OnInit {
  blogs: any = [];
  show: boolean = false;
  baseURL: any = environment.baseURL;
  color: any = '#FDFFD0';
  currentPage: number = 1;
  lastPage: number = 1;
  total: number = 1;
  categories: any = [];
  activeId: any = null;
  empty: boolean = false;
  isLoading = false;
  slug: any;
  loading: boolean = true;
  constructor(
    private blog: AppService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initializeComponent();
    this.blog.getDataFetched().subscribe((res: any) => {
      this.loading = res;
    });
  }
  initializeComponent() {
    this.blog.getCategories().subscribe(
      (res: any) => {
        this.blog.setDataFetched(false);
        this.categories = res?.data;
        console.log('Categories loaded:', this.categories);
        this.activatedRoute.queryParams.subscribe((params) => {
          const categorySlug = params['category'];
          this.findCategoryBySlug(categorySlug);
        });
      },
      (error) => {
        console.error('Error fetching categories:', error);
        this.blog.setDataFetched(false);
      }
    );
  }
  findCategoryBySlug(categorySlug: string) {
    const foundCategory = this.categories.find((cat: any) => {
      if (!cat.name_EN) return false;
      const slug = this.generateSlug(cat.name_EN);
      return slug === categorySlug;
    });
    if (foundCategory) {
      this.activeId = foundCategory.id;
      this.blogs = [];
      this.getProjects(1, this.activeId);
      console.log('1');
    } else {
      // Category not found, fallback to all blogs
      console.warn('Category not found for slug:', categorySlug);
      this.activeId = null;
      this.blogs = [];
      this.getProjects(1, null);
      console.log('2');
    }
  }
  generateSlug(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  getProjects(page?: number, id?: any) {
    this.show = false;
    this.empty = false;
    this.blog
      .blogs(page, id)
      .pipe(map((res) => res['data']))
      .subscribe((projects) => {
        this.blogs.push(...projects.data);
        this.show = true;
        this.isLoading = false;
        if (this.blogs.length == 0) {
          this.empty = true;
        }
        this.currentPage = projects.current_page;
        this.lastPage = projects.last_page;
        this.total = projects.total;
      });
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    const threshold = 100;
    const position = window.innerHeight + window.scrollY;
    const height = document.body.scrollHeight;

    if (
      position >= height - threshold &&
      this.currentPage < this.lastPage &&
      !this.isLoading
    ) {
      this.loadMore();
    }
  }

  onScrollDiv(event: any) {
    const element = event.target;
    const threshold = 100;

    if (
      element.scrollHeight - element.scrollTop <=
      element.clientHeight + threshold
    ) {
      if (this.currentPage < this.lastPage && !this.isLoading) {
        this.loadMore();
      }
    }
  }

  onError(event: any) {
    event.target.src = 'assets/No-Image-Placeholder.svg';
  }

  onErrorSvg(event: any) {
    event.target.src =
      'assets/images/error-placeholder-image-2e1q6z01rfep95v0.svg';
  }

  router_details(item: any) {
    const sourceTitle = item.meta_title?.trim() || item.title?.trim();
    if (!sourceTitle) return;

    const slug = this.generateSlug(sourceTitle);
    this.router.navigate(['blog', slug]);
  }

  loadMore() {
    if (this.currentPage < this.lastPage && !this.isLoading) {
      this.isLoading = true;
      this.currentPage += 1;
      this.getProjects(this.currentPage, this.activeId);
    }
  }

  getCategories() {
    // This is now handled in initializeComponent
  }

  changeCategory(id: any) {
    if (id === 0 || id === null) {
      console.log('All categories selected');
      this.activeId = null;
      this.router.navigate([], {
        queryParams: { category: null },
        queryParamsHandling: 'merge',
      });
      this.currentPage = 1;
      this.empty = false;
      this.blogs = [];
      // this.getProjects(1, null);
      return;
    }

    this.activeId = id;
    const category = this.categories.find((cat: any) => cat.id === id);
    if (!category) return;

    const categoryName = category.name_EN?.trim() || '';
    const categorySlug = this.generateSlug(categoryName);

    console.log('Selected category:', categoryName, '→ slug:', categorySlug);
    this.currentPage = 1;
    this.empty = false;
    this.blogs = [];

    // Update URL with slug
    this.router.navigate([], {
      queryParams: { category: categorySlug || null },
      queryParamsHandling: 'merge',
    });

    // this.getProjects(1, this.activeId);
  }
}
