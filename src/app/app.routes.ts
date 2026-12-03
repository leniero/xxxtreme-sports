import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

const t = (name: string) => `${name} — XXXtreme Sports`;

export const routes: Routes = [
  { path: '', component: Home, title: 'XXXtreme Sports' },
  {
    path: 'shop',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop),
    title: t('Shop'),
  },
  {
    path: 'collections',
    loadComponent: () => import('./pages/collections/collections').then((m) => m.Collections),
    title: t('Collections'),
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then((m) => m.About),
    title: t('About the brand'),
  },
  {
    path: 'about/designer',
    loadComponent: () => import('./pages/designer/designer').then((m) => m.Designer),
    title: t('About the designer'),
  },
  {
    path: 'media',
    loadComponent: () => import('./pages/media/media').then((m) => m.Media),
    title: t('Media'),
  },
  {
    path: 'club',
    loadComponent: () => import('./pages/club/club').then((m) => m.Club),
    title: t('The Club'),
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
    title: t('Contact'),
  },
  {
    path: 'p/:handle',
    loadComponent: () => import('./pages/product/product').then((m) => m.ProductPage),
    title: t('Product'),
  },
  { path: '**', redirectTo: '' },
];
