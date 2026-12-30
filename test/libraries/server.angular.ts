// The half of Angular that is for a server, which a browser never gets by itself. `server:angular` is this file, with it.
import '@angular/compiler';
import * as common from '@angular/common';
import * as core from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import * as parts from '../../src/libraries/angular/index.js';

export const half = { core, common, parts };
/** The whole page, as text. */
export const draw = async (App: core.Type<unknown>): Promise<string> => {
  // It takes the place of `KeyboardEvent` and the like, as a server has none.
  const own = Object.entries(Object.getOwnPropertyDescriptors(globalThis)).filter(([name]) => /^[A-Z]/.test(name));
  const page = await renderApplication(
    (context) =>
      bootstrapApplication(App, { providers: [provideServerRendering(), provideClientHydration()] }, context),
    {
      document: '<html><head></head><body><test-app></test-app></body></html>',
      url: 'http://localhost/',
      allowedHosts: ['localhost'],
    },
  );
  for (const [name, each] of own) if (each.configurable) Object.defineProperty(globalThis, name, each);
  // It says for all of the page that this is a server.
  Reflect.deleteProperty(globalThis, 'ngServerMode');
  return page;
};
