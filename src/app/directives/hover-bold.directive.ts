import { Directive, HostBinding, HostListener } from '@angular/core';

@Directive({
  selector: '[appHoverBold]',
  standalone: true
})
export class HoverBoldDirective {
  @HostBinding('style.fontWeight') fontWeight: string | null = null;

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.fontWeight = 'bold';
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.fontWeight = null;
  }
}
