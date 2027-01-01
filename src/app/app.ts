import { Component } from '@angular/core';
import { Catalog } from './features/catalog/catalog';

@Component({
  selector: 'app-root',
  imports: [Catalog],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}