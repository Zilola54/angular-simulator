import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, Observable, distinctUntilChanged, map } from 'rxjs';
import { usePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import Lara from '@primeuix/themes/lara';
import Nora from '@primeuix/themes/nora';

export type ThemeName = 'aura' | 'lara' | 'nora';
export type ColorMode = 'light' | 'dark';

export interface ThemeState {
  theme: ThemeName;
  colorMode: ColorMode;
}

const STORAGE_KEY = 'app-theme-state';

const DEFAULT_STATE: ThemeState = {
  theme: 'aura',
  colorMode: 'light'
};

const THEME_PRESETS: Record<ThemeName, any> = {
  aura: Aura,
  lara: Lara,
  nora: Nora
};

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  // Единый источник состояния (инициализируется из LocalStorage или дефолтными значениями)
  private readonly stateSubject = new BehaviorSubject<ThemeState>(this.loadInitialState());

  // Публичные потоки для реактивной подписки в компонентах
  readonly state$: Observable<ThemeState> = this.stateSubject.asObservable();

  readonly theme$: Observable<ThemeName> = this.state$.pipe(
    map((state) => state.theme),
    distinctUntilChanged()
  );

  readonly colorMode$: Observable<ColorMode> = this.state$.pipe(
    map((state) => state.colorMode),
    distinctUntilChanged()
  );

  constructor() {
    // Реактивно применяем изменения в DOM и сохраняем в LocalStorage при каждом обновлении состояния
    this.state$.subscribe((state) => {
      this.applyTheme(state.theme);
      this.applyColorMode(state.colorMode);
      this.saveState(state);
    });
  }

  /** Получить текущее значение состояния синхронно */
  get currentState(): ThemeState {
    return this.stateSubject.getValue();
  }

  /** Сменить активную тему (например, 'aura' | 'lara' | 'nora') */
  setTheme(theme: ThemeName): void {
    this.updateState({ theme });
  }

  /** Сменить цветовой режим ('light' | 'dark') */
  setColorMode(colorMode: ColorMode): void {
    this.updateState({ colorMode });
  }

  /** Переключить цветовой режим между светлым и тёмным */
  toggleColorMode(): void {
    const nextMode: ColorMode = this.currentState.colorMode === 'light' ? 'dark' : 'light';
    this.setColorMode(nextMode);
  }

  private updateState(partialState: Partial<ThemeState>): void {
    this.stateSubject.next({
      ...this.currentState,
      ...partialState
    });
  }

  private applyTheme(theme: ThemeName): void {
    const preset = THEME_PRESETS[theme] ?? THEME_PRESETS.aura;
    usePreset(preset);
  }

  private applyColorMode(mode: ColorMode): void {
    const htmlElement = this.document.documentElement;
    if (mode === 'dark') {
      htmlElement.classList.add('app-dark');
    } else {
      htmlElement.classList.remove('app-dark');
    }
  }

  private loadInitialState(): ThemeState {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return DEFAULT_STATE;
      }
      const parsed = JSON.parse(saved) as Partial<ThemeState>;
      return {
        theme: parsed.theme && parsed.theme in THEME_PRESETS ? parsed.theme : DEFAULT_STATE.theme,
        colorMode: parsed.colorMode === 'dark' || parsed.colorMode === 'light' ? parsed.colorMode : DEFAULT_STATE.colorMode
      };
    } catch {
      return DEFAULT_STATE;
    }
  }

  private saveState(state: ThemeState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Ошибка сохранения темы в LocalStorage:', error);
    }
  }
}