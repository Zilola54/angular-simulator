import { Component, inject } from '@angular/core';
import {RouterLink, RouterLinkActive } from '@angular/router';
import { MessageService } from '../../app/services/message.service';
import { MessageType } from '../../enums/Messege';
import { ImenuItems } from '../../interfaces/ImenuItems';
import { AsyncPipe, DatePipe } from '@angular/common';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormsModule } from '@angular/forms';
import { ThemeService, ThemeName } from '../services/ThemeService'; 
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    SelectButtonModule,
    FontAwesomeModule,
    ToggleSwitchModule,
    FormsModule,
    AsyncPipe,
    DatePipe,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {

  private readonly messageService: MessageService = inject(MessageService);

  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly themeService = inject (ThemeService);

  readonly themeOptions: { label: string; value: ThemeName }[] = [
    { label: 'Aura', value: 'aura' },
    { label: 'Lara', value: 'lara' },
    { label: 'Nora', value: 'nora' }
  ];

  menuItems: ImenuItems[] = [
    {
      title: 'Главная',
      url: '/',
      isExact: true,
    },
    {
      title: 'Пользователи',
      url: '/users',
      isExact: false,
    }
  ]

  companyName: string = 'РУМТИБЕТ';
  isDateActive: boolean = true;
  counter: number = 0;
  isLoading: boolean = true;
  currentDate: Date = new Date();

  onThemeChange(theme: ThemeName | null): void {
    if (theme) {
      this.themeService.setTheme(theme);
    }
  }

  onThemeModeToggle(isDark: boolean): void {
    this.themeService.setColorMode(isDark ? 'dark' : 'light');
  }

  ngOnInit(): void {
    this.startTimer();

    setTimeout((): void => {
      this.isLoading = false;
    }, 2000);
  }
  
  ngOnDestroy(): void {
    if (this.timerId !== null) {
    clearInterval(this.timerId);
    }
  }

  startTimer(): void {
    this.timerId = setInterval((): void => {
      this.currentDate = new Date();
      }, 1000);
  }

  toggleWidget(): void {
    this.isDateActive = !this.isDateActive;

    if (this.isDateActive) {
      this.startTimer();
    } else if (this.timerId !== null) {
    clearInterval(this.timerId);
    }
  }

  triggerMessage(text: string, typeString: 'SUCCESS' | 'INFO' | 'WARN' | 'ERROR', desc: string): void {
      const type: MessageType = MessageType[typeString];
    if (type === MessageType.SUCCESS) {
      this.messageService.showSuccess(text, desc);
    } else if (type === MessageType.INFO) {
      this.messageService.showInfo(text, desc);
    } else if (type === MessageType.WARN) {
      this.messageService.showWarn(text, desc);
    } else if (type === MessageType.ERROR) {
      this.messageService.showError(text, desc);
    }
  }
}

