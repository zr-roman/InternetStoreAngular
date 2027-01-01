import { readLanguagePreference } from './app/core/i18n/language';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

document.documentElement.lang = readLanguagePreference();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
