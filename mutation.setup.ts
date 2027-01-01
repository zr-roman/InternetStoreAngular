import { registerLocales } from './src/app/core/i18n/register-locales';
import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

registerLocales();

TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
