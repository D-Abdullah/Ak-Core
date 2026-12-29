/**
 * Who may open which page. Every page says it, and one that says nothing is closed. It protects no data: the API
 * checks every request. It spares the reader a page that cannot work, and shows a forgotten decision at once.
 */
import { inject, InjectionToken } from '@angular/core';
import { Router } from '@angular/router';
import type { CanActivateChildFn, Route, Routes } from '@angular/router';

/** Everybody, everybody who is signed in, or whoever has this permission of the API. */
export type PageAccess = 'public' | 'signed-in' | { needs: string };
/** An address with its decision. Without one the type check fails. */
export type Page = Route & { data: { access: PageAccess } };
/** What the API says about the person: the permissions of their role. */
export interface Me {
  permissions: readonly string[];
}
/** Asks the API who is signed in, and gives nothing for a visitor. It throws when the API cannot be reached. */
export const ASK_ME = new InjectionToken<() => Promise<Me | undefined>>('who is signed in');

const decide: CanActivateChildFn = async (route, state) => {
  const page = route.routeConfig;
  // A group of addresses shows nothing itself; each page in it is asked on its own.
  if (!page?.component && !page?.loadComponent) return true;
  // From the page itself and not from `route.data`, which can come down from the group above it.
  const access = page.data?.['access'] as PageAccess | undefined;
  if (access === 'public') return true;

  const router = inject(Router);
  const me = await inject(ASK_ME)();
  // The sign-in page follows `next` only to a path of the own application: it starts with one slash, and no second
  // slash, backslash, tab or line break follows it. Otherwise that page is an open redirect.
  if (!me) return router.createUrlTree(['/sign-in'], { queryParams: { next: state.url } });
  const open = access === 'signed-in' || (access !== undefined && me.permissions.includes(access.needs));
  return open || router.createUrlTree(['/not-allowed']);
};

/** The routes of the application: `provideRouter(closedByDefault([...]))`. `/sign-in` and `/not-allowed` are public. */
export const closedByDefault = (pages: readonly Page[]): Routes => [{ path: '', canActivateChild: [decide], children: [...pages] }];
