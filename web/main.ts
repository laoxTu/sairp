import { bootstrapApplication } from '@angular/platform-browser';

import { App } from '@/sample/web/app';
import { appConfig } from '@/sample/web/app.config';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
