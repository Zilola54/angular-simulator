import { Component, Input, Output, EventEmitter  } from '@angular/core';
import { IUsers } from '../../interfaces/IUsers';
import { UpperCasePipe } from '@angular/common';
import { PhoneFormatPipe } from '../pipes/phone-format.pipe';
import { HoverBoldDirective } from '../directives/hover-bold.directive';
import { AnimatedGradientBorderDirective } from '../directives/animated-gradient-border.directive';

@Component({
  selector: 'app-user-card',
  imports: [UpperCasePipe, PhoneFormatPipe, HoverBoldDirective, AnimatedGradientBorderDirective],
  templateUrl: './user-card.component.html',
  styleUrl: './user-card.component.scss',
})

export class UserCardComponent {
  @Input({ required: true }) public user!: IUsers
  @Output() public delete: EventEmitter<number> = new EventEmitter<number>();

  remove(): void {
    this.delete.emit(this.user.id);
  }
}
