import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { map } from 'rxjs/operators';
import { AppService } from 'src/app/app.service';
import { environment } from 'src/environments/environment';
import * as AOS from 'aos';
var projects = require('src/app/data/projects.json');

@Component({
  selector: 'app-our-work',
  templateUrl: './our-work.component.html',
  styleUrls: ['./our-work.component.scss'],
})
export class OurWorkComponent implements OnInit {
  public projects;
  show: boolean = false;
  public baseURL = environment.baseURL;
  loading: boolean = true;
  constructor(
    public translate: TranslateService,
    private service: AppService,
    private spinner: NgxSpinnerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    AOS.init();
    this.getProjects();
    this.service.getDataFetched().subscribe((res) => {
      this.loading = res;
    });
  }

  getProjects() {
    this.spinner.show();
    this.service
      .projects()
      .pipe(map((res) => res['data']))
      .subscribe(
        (projects) => {
          this.service.setDataFetched(false);
          this.projects = projects;
          setTimeout(() => {
            this.show = true;
          }, 500);
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.service.setDataFetched(false);
        }
      );
  }
  openProject(item: any) {
    const sourceTitle = item.slug?.trim() || item.name_EN?.trim();
    if (!sourceTitle) return;
    this.router.navigate(['/our-work', sourceTitle]);
  }
}
