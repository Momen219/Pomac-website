import {
  Component,
  HostListener,
  ElementRef,
  OnInit,
  AfterViewInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import * as AOS from 'aos';
import { environment } from 'src/environments/environment';
import { AppService } from './app.service';
import { forkJoin, map } from 'rxjs';
import { settings } from 'cluster';
declare global {
  interface Window {
    deferGTM?: () => void;
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
  showWhats: boolean = true;
  title = 'pomac-new';
  is_opened = false;
  setting: any;
  text: string = '';
  url: string = '';
  trackingAccepted = false;
  isMobile: boolean = false;
  isReloading: boolean = false;
  notTrueVersion: boolean = false;
  reloadNow: boolean = false;
  loading = false;
  homeData: any = [];
  constructor(
    public translate: TranslateService,
    private appService: AppService,
    private elementRef: ElementRef,
    private router: Router
  ) {
    this.switchLanguage('ar');
    translate.setDefaultLang('ar');
  }
  ngAfterViewInit(): void {}
  ngOnInit(): void {
    // setTimeout(() => {
    //   this.loading = false;
    // }, 3000);
    this.getAllHomeData();
    this.appService.getDataFetched().subscribe((status) => {
      this.loading = status;
      console.log(this.loading, 'Loading');
    });

    AOS.init({ once: true });
    if (window.location.pathname === '') {
      this.router.navigate(['/home']);
    }
    const accepted = localStorage.getItem('trackingAccepted');
    if (accepted === 'true') {
      this.trackingAccepted = true;
      this.pushTrackingEvent();
    } else if (accepted === 'false') {
      this.trackingAccepted = true;
    }
    // Mobile checker
    this.checkMobile();
    window.addEventListener('resize', this.checkMobile.bind(this));
    // Version check
    const currentVersion = environment.appVersion;
    const savedVersion = localStorage.getItem('appVersion');
    if (savedVersion && savedVersion !== currentVersion) {
      this.notTrueVersion = true;
      this.isReloading = true; // ✅ عرض شاشة "يرجى الانتظار"

      if ('caches' in window) {
        caches.keys().then((names) => {
          names.forEach((name) => caches.delete(name));
        });
      }
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          registrations.forEach((reg) => reg.unregister());
        });
      }
      setTimeout(() => {
        localStorage.setItem('appVersion', currentVersion);
        window.location.reload();
      }, 500); // ✅ انتظر ثانيتين قبل إعادة التحميل
    } else {
      // ✅ First visit or correct version
      localStorage.setItem('appVersion', currentVersion);
    }
  }
  getAllHomeData() {
    forkJoin({
      blogs: this.appService.getChoosenBlogs(),
      projects: this.appService.homeProjects(),
      services: this.appService.homeServices(),
      sections: this.appService.homeSections(),
      settings: this.appService.setting(),
      faqs: this.appService.homeFaqs(),
    })
      .pipe(
        map((res: any) => ({
          blogs: res.blogs['data'],
          projects: res.projects['data'],
          services: res.services['data'],
          sections: res.sections['data'],
          faqs: res.faqs['data'],
          settings: res.settings['data'],
        }))
      )
      .subscribe({
        next: (data) => {
          this.appService.setData(data);
          this.setting = data.settings;
          console.log(this.homeData, 'Home Data');
          this.loading = false;
          this.appService.setDataFetched(false);
        },
        error: (err) => {},
        complete: () => {},
      });
  }
  acceptTracking() {
    localStorage.setItem('trackingAccepted', 'true');
    this.trackingAccepted = true;
    if (typeof window.deferGTM === 'function') {
      window.deferGTM();
    }
    this.pushTrackingEvent();
  }
  rejectTracking() {
    localStorage.setItem('trackingAccepted', 'false');
    this.trackingAccepted = true;
    // ❌ بدون تفعيل أي تتبع
  }
  pushTrackingEvent() {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({
      event: 'allowTracking',
    });
  }
  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    // Check if click is outside the WhatsApp component
    const whatsappElement =
      this.elementRef.nativeElement.querySelector('.whatsapp');
    const waButton =
      this.elementRef.nativeElement.querySelector('.container-wa a');
    if (whatsappElement && !whatsappElement.contains(event.target)) {
      // Also make sure we're not clicking the WhatsApp button itself
      if (!waButton?.contains(event.target)) {
        this.showWhats = false;
      }
    }
  }
  switchLanguage(language: string) {
    this.translate.use(language);
    if (language !== 'ar' && document.documentElement.hasAttribute('dir')) {
      document.documentElement.removeAttribute('dir');
    } else if (
      language === 'ar' &&
      !document.documentElement.hasAttribute('dir')
    ) {
      document.documentElement.setAttribute('dir', 'rtl');
    }
    localStorage.setItem('lang', language);
  }
  sendDirect() {
    this.url = `https://api.whatsapp.com/send?phone=201094969284`;
    window.open(this.url, '_blank');
    this.showWhats = false;
  }
  toggleWhatsapp(event?: MouseEvent) {
    event?.stopPropagation(); // prevent bubbling
    if (this.isMobile == true) {
      console.log('mobile');
      this.sendDirect(); // open WhatsApp directly
      return;
    }
    this.showWhats = !this.showWhats;
  }
  ngOnDestroy() {
    window.removeEventListener('resize', this.checkMobile);
  }
  checkMobile = () => {
    this.isMobile = window.innerWidth <= 1024;
    if (this.isMobile) {
      this.showWhats = false;
    }
  };
  reload() {
    localStorage.setItem('appVersion', environment.appVersion);
    window.location.reload();
  }
}
