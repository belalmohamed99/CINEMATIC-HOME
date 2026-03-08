import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MoviesService } from 'src/app/core/services/movies.service';
import myAppConfig from 'src/app/core/config/my-app-config';

@Component({
  selector: 'app-latest-trailers',
  templateUrl: './latest-trailers.component.html',
  styleUrls: ['./latest-trailers.component.css'],
})
export class LatestTrailersComponent implements OnInit {
  selectedTrailer: any = null;
  openPopUp: boolean = false;

  hoveredTab: string | null = null;
  hoveredTrailer: any = null;
  readonly chunkSize = 4;

  categories = [
    { id: 'trending', name: 'Trending' },
    { id: 'topRated', name: 'Top Rated' },
    { id: 'upcoming', name: 'Upcoming' },
    { id: 'nowPlaying', name: 'In Theaters' },
    { id: 'popular', name: 'Popular' },
  ];

  activeCategory: string = 'trending';
  trailers: any[] = [];
  // ✅ property عادية بدل getter — بتتحسب مرة واحدة بس
  trailerChunks: any[][] = [];
  loading: boolean = true;
  error: string | null = null;

  constructor(
    private moviesService: MoviesService,
    private _sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    this.loadTrailers(this.activeCategory);
  }

  // ── Style methods ──────────────────────────────────────

  getTabStyle(categoryId: string): object {
    const isActive = this.activeCategory === categoryId;
    const isHovered = this.hoveredTab === categoryId;
    return {
      'font-family': 'DM Sans, sans-serif',
      'font-size': '.8rem',
      'font-weight': '500',
      'letter-spacing': '.12em',
      'text-transform': 'uppercase',
      padding: '8px 20px',
      'border-radius': '4px',
      outline: 'none',
      cursor: 'pointer',
      transition: 'all .22s ease',
      border: isActive
        ? '1px solid #e50914'
        : isHovered
          ? '1px solid rgba(229,9,20,.4)'
          : '1px solid rgba(255,255,255,.07)',
      background: isActive
        ? '#e50914'
        : isHovered
          ? 'rgba(229,9,20,.12)'
          : 'rgba(255,255,255,.06)',
      color: isActive ? '#fff' : isHovered ? '#f0f0f5' : '#7a7a9a',
      'box-shadow': isActive ? '0 0 18px rgba(229,9,20,.35)' : 'none',
    };
  }

  getThumbStyle(trailerId: any): object {
    const hovered = this.hoveredTrailer === trailerId;
    return {
      'object-fit': 'cover',
      display: 'block',
      transition: 'transform .4s ease, filter .4s ease',
      transform: hovered ? 'scale(1.05)' : 'scale(1)',
      filter: hovered ? 'brightness(.55)' : 'brightness(1)',
    };
  }

  getOverlayStyle(trailerId: any): object {
    return {
      opacity: this.hoveredTrailer === trailerId ? '1' : '0',
      transition: 'opacity .28s ease',
      background:
        'radial-gradient(circle at center,rgba(229,9,20,.18) 0%,transparent 70%)',
    };
  }

  getPlayIconStyle(trailerId: any): object {
    const hovered = this.hoveredTrailer === trailerId;
    return {
      filter: 'drop-shadow(0 0 14px rgba(229,9,20,.8))',
      transition: 'transform .22s ease',
      transform: hovered ? 'scale(1.12)' : 'scale(1)',
    };
  }

  getTitleBarStyle(trailerId: any): object {
    const hovered = this.hoveredTrailer === trailerId;
    return {
      padding: '28px 14px 12px',
      'font-size': '.85rem',
      'font-weight': '500',
      color: '#fff',
      background: 'linear-gradient(to top,rgba(0,0,0,.85) 0%,transparent 100%)',
      transition: 'opacity .28s ease, transform .28s ease',
      'white-space': 'nowrap',
      overflow: 'hidden',
      'text-overflow': 'ellipsis',
      opacity: hovered ? '1' : '0',
      transform: hovered ? 'translateY(0)' : 'translateY(4px)',
    };
  }

  // ── Data methods ───────────────────────────────────────

  changeCategory(category: string): void {
    this.activeCategory = category;
    this.loading = true;
    this.error = null;
    this.trailers = [];
    this.trailerChunks = [];
    this.loadTrailers(category);
  }

  loadTrailers(category: string): void {
    this.moviesService.getTrailersByCategory(category).subscribe({
      next: (data: any) => {
        this.trailers = this.processTrailerData(data);
        this.trailerChunks = this.buildChunks(this.trailers); // ✅ نحسبها هنا مرة واحدة
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching trailer data:', err);
        this.error = 'Failed to load trailer data. Please try again later.';
        this.loading = false;
      },
    });
  }

  // ✅ method خاصة بالـ chunking — مش getter
  private buildChunks(trailers: any[]): any[][] {
    const chunks: any[][] = [];
    for (let i = 0; i < trailers.length; i += this.chunkSize) {
      chunks.push(trailers.slice(i, i + this.chunkSize));
    }
    return chunks;
  }

  processTrailerData(data: any): any[] {
    if (!data || !data.results) return [];
    return data.results
      .map((movie: any) => {
        if (!movie.trailer) return null;
        const originalKey = movie.trailer.key;
        const trailer: any = {
          id: movie.id,
          title: movie.title || movie.name,
          type: movie.trailer.type,
          site: movie.trailer.site,
          name: movie.trailer.name || movie.title,
          published_at: movie.trailer.published_at,
          videoThumbnail: movie.backdrop_path
            ? myAppConfig.tmdb.highQualityImgUrl + movie.backdrop_path
            : myAppConfig.tmdb.thumbnailUrl + originalKey + '/0.jpg',
        };
        trailer.key = this._sanitizer.bypassSecurityTrustResourceUrl(
          myAppConfig.tmdb.videoUrl + originalKey + '?autoplay=1',
        );
        return trailer;
      })
      .filter(Boolean);
  }

  openTrailer(trailer: any): void {
    this.selectedTrailer = {
      key: trailer.key,
      type: trailer.type,
      site: trailer.site,
      name: trailer.name,
    };
    this.openPopUp = true;
  }

  resetData(event: boolean): void {
    this.selectedTrailer = null;
    this.openPopUp = !event;
  }
}
