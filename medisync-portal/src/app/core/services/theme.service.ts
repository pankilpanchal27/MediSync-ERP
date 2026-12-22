import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  isDark = signal<boolean>(localStorage.getItem('medisync_theme') !== 'light');

  constructor() {
    effect(() => {
      const dark = this.isDark();
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      localStorage.setItem('medisync_theme', dark ? 'dark' : 'light');
    });
  }

  toggleTheme() {
    this.isDark.update(v => !v);
  }
}
