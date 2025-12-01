import { Component } from '@angular/core';
import { AppService } from 'src/app/app.service';

@Component({
  selector: 'app-proccess',
  templateUrl: './proccess.component.html',
  styleUrls: ['./proccess.component.scss'],
})
export class ProccessComponent {
  loading: boolean = true;
  processes: any[] = [
    {
      icon: 'assets/icons/magnifying-glass_5008371 2 (1).webp',
      title: 'أبحاث ما قبل التأسيس :',
      description: 'نفهم جمهورك والسوق لضمان جاهزية فكرتك.',
    },
    {
      icon: 'assets/icons/rocket_13334937 2 (1).webp',
      title: 'بناء MVP :',
      description: 'نصمم ونطور منتجك الأولي بسرعة وبأعلى جودة.',
    },
    {
      icon: 'assets/icons/chart_2561257 2 (1).webp',
      title: 'التسويق والنمو :',
      description: 'نساعدك في جذب العملاء، بناء الوعي، وتحقيق نمو مستدام.',
    },
    {
      icon: 'assets/icons/money_5027499 2 (1).webp',
      title: 'إعداد الجولات الاستثمارية :',
      description: 'نهيئك لجذب المستثمرين وتمويل شركتك.',
    },
  ];
  baseURL: any;
  constructor(private service: AppService) {
    this.service.getDataFetched().subscribe((data) => {
      this.loading = data;
    });
  }
  openWhatsapp() {
    window.open('https://api.whatsapp.com/send?phone=201094969284', '_blank');
  }
}
