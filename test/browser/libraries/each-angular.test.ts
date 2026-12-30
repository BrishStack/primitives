import '@angular/compiler';
import * as common from '@angular/common';
import * as core from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import * as server from 'server:angular';
import { describe } from 'vitest';
import * as parts from '../../../src/libraries/angular/index.js';
import { componentOf, h, ui } from '../../libraries/angular.js';
import { type Draw, eachWorks } from '../../libraries/each.js';

const start = (host: HTMLElement, make: () => unknown, providers: core.EnvironmentProviders[] = []) => {
  const App = componentOf(make(), { core, common, parts }, 'test-app');
  if (!host.firstElementChild) host.append(document.createElement('test-app'));
  let app: core.ApplicationRef | undefined;
  bootstrapApplication(App, { providers }).then(
    (made) => {
      app = made;
    },
    (error) => console.error(error),
  );
  return () => app?.destroy();
};

describe('drawn in the browser', () => {
  const draw: Draw = (host, make) => start(host, make);
  eachWorks(h, ui, draw);
});

describe('taken over from a server', () => {
  const draw: Draw = (host, make) => {
    let stop: (() => void) | undefined;
    server.draw(componentOf(make(), server.half, 'test-app')).then(
      (page) => {
        host.innerHTML = /<body[^>]*>([\s\S]*)<\/body>/.exec(page)![1]!;
        // Angular looks for its mark at the start of the page.
        document.body.prepend(host.firstChild!);
        stop = start(host, make, [provideClientHydration()]);
      },
      (error) => console.error(error),
    );
    return () => stop?.();
  };
  eachWorks(h, ui, draw);
});
