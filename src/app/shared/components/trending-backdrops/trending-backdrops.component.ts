import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  DoCheck,
} from '@angular/core';
import myAppConfig from 'src/app/core/config/my-app-config';

@Component({
  selector: 'app-trending-backdrops',
  templateUrl: './trending-backdrops.component.html',
  styleUrls: ['./trending-backdrops.component.css'],
})
export class TrendingBackdropsComponent implements OnInit, OnChanges, DoCheck {
  highQualityImgUrl: string = myAppConfig.tmdb.highQualityImgUrl;

  @Input() title: string = '';
  @Input() trendingList: any[] = [];

  // ── Carousel ───────────────────────────────────────────
  readonly chunkSize = 4;
  trendingChunks: any[][] = [];
  hoveredCard: any = null;
  carouselId: string =
    'trendingCarousel_' + Math.random().toString(36).slice(2, 7);

  // نتتبع طول الـ list عشان نكتشف لما الـ data تيجي
  private lastListLength = 0;
  // ──────────────────────────────────────────────────────

  constructor() {}

  ngOnInit(): void {
    this.trendingChunks = this.buildChunks(this.trendingList);
    this.lastListLength = this.trendingList.length;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['trendingList']) {
      this.trendingChunks = this.buildChunks(this.trendingList);
      this.lastListLength = this.trendingList.length;
    }
  }

  // بيتكال في كل change detection cycle —
  // بس بنعمل حاجة بس لما الـ list تتغير فعلاً
  ngDoCheck(): void {
    if (this.trendingList.length !== this.lastListLength) {
      this.trendingChunks = this.buildChunks(this.trendingList);
      this.lastListLength = this.trendingList.length;
    }
  }

  private buildChunks(list: any[]): any[][] {
    const chunks: any[][] = [];
    for (let i = 0; i < list.length; i += this.chunkSize) {
      chunks.push(list.slice(i, i + this.chunkSize));
    }
    return chunks;
  }

  // ── Style methods ──────────────────────────────────────

  getThumbStyle(id: any): object {
    const hovered = this.hoveredCard === id;
    return {
      'object-fit': 'cover',
      display: 'block',
      transition: 'transform .4s ease, filter .4s ease',
      transform: hovered ? 'scale(1.05)' : 'scale(1)',
      filter: hovered ? 'brightness(.55)' : 'brightness(1)',
    };
  }

  getOverlayStyle(id: any): object {
    return {
      opacity: this.hoveredCard === id ? '1' : '0',
      transition: 'opacity .28s ease',
      background:
        'radial-gradient(circle at center, rgba(229,9,20,.12) 0%, transparent 70%)',
    };
  }

  getTitleStyle(id: any): object {
    const hovered = this.hoveredCard === id;
    return {
      padding: '28px 12px 10px',
      'font-size': '.85rem',
      'font-weight': '500',
      color: '#fff',
      background:
        'linear-gradient(to top, rgba(0,0,0,.9) 0%, transparent 100%)',
      transition: 'opacity .28s ease, transform .28s ease',
      'white-space': 'nowrap',
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      opacity: hovered ? '1' : '0',
      transform: hovered ? 'translateY(0)' : 'translateY(4px)',
    };
  }
}
