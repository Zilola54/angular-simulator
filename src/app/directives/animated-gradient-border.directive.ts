import {
  DestroyRef,
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  Renderer2,
  inject,
} from '@angular/core';

export interface GradientBorderConfig {
  delay?: number;
  colors?: string[];
  thickness?: string;
}

@Directive({
  selector: '[appAnimatedGradientBorder]',
  standalone: true,
})
export class AnimatedGradientBorderDirective implements OnInit {
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef<HTMLElement>);
  private readonly renderer: Renderer2  = inject(Renderer2);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  private readonly defaultConfig: Required<GradientBorderConfig> = {
    delay: 1000,
    colors: ['#ff0080', '#7928ca', '#0070f3', '#38bdf8'],
    thickness: '2px',
  };

  private currentConfig: Required<GradientBorderConfig> = { ...this.defaultConfig };
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private isActive: boolean = false;

  @Input('GradientConfiguration')
  set gradientConfiguration(config: GradientBorderConfig | undefined | '') {
    if (config && typeof config === 'object') {
      this.currentConfig = {
        ...this.defaultConfig,
        ...config,
      };
    } else {
      this.currentConfig = { ...this.defaultConfig };
    }

    if (this.isActive) {
      this.applyGradientStyles();
    }
  }

  constructor() {
    this.destroyRef.onDestroy((): void => this.clearTimer());
  }

  ngOnInit(): void {
    this.injectKeyframesIfNeeded();
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.clearTimer();

    this.timerId = setTimeout((): void => {
      this.activateEffect();
    }, this.currentConfig.delay);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.clearTimer();
    if (this.isActive) {
      this.resetEffect();
    }
  }

  private activateEffect(): void {
    this.isActive = true;
    this.applyGradientStyles();
  }

  private applyGradientStyles(): void {
    const nativeEl: HTMLElement = this.el.nativeElement;
    const { colors, thickness }: Required<GradientBorderConfig> = this.currentConfig;

    const computedBg: string = getComputedStyle(nativeEl).backgroundColor;
    const innerBg: string =
      computedBg === 'rgba(0, 0, 0, 0)' || computedBg === 'transparent'
        ? '#ffffff'
        : computedBg;

    const gradientColors: string = [...colors, colors[0]].join(', ');

    this.renderer.setStyle(nativeEl, 'appearance', 'none');
    this.renderer.setStyle(nativeEl, '-webkit-appearance', 'none');
    this.renderer.setStyle(nativeEl, 'outline', 'none');

    this.renderer.setStyle(nativeEl, 'border', `${thickness} solid transparent`);
    this.renderer.setStyle(
      nativeEl,
      'background-image',
      `linear-gradient(${innerBg}, ${innerBg}), linear-gradient(90deg, ${gradientColors})`
    );
    this.renderer.setStyle(nativeEl, 'background-origin', 'border-box');
    this.renderer.setStyle(nativeEl, 'background-clip', 'padding-box, border-box');
    this.renderer.setStyle(nativeEl, 'background-size', '200% 200%');
    this.renderer.setStyle(nativeEl, 'animation', 'gradient-border-flow 3s linear infinite');
  }

  private resetEffect(): void {
    this.isActive = false;
    const nativeEl: HTMLElement = this.el.nativeElement;

    const stylesToRemove: string[] = [
      'appearance',
      '-webkit-appearance',
      'outline',
      'border',
      'background-image',
      'background-origin',
      'background-clip',
      'background-size',
      'animation',
    ];

    stylesToRemove.forEach((prop: string): void => this.renderer.removeStyle(nativeEl, prop));
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private injectKeyframesIfNeeded(): void {
    const styleId: string = 'animated-gradient-border-keyframes';
    if (!document.getElementById(styleId)) {
      const style: HTMLStyleElement = this.renderer.createElement('style');
      this.renderer.setAttribute(style, 'id', styleId);
      const text: Text = this.renderer.createText(`
        @keyframes gradient-border-flow {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `);
      this.renderer.appendChild(style, text);
      this.renderer.appendChild(document.head, style);
    }
  }
}