import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterOutlet } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';

import { provideRouter } from '@web/routes.js';

import { SignInPage } from './page.js';

describe('SignInPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignInPage, RouterOutlet, ToastModule, ConfirmDialogModule],
      providers: [
        provideRouter(),
        provideHttpClient(),
        provideHttpClientTesting(),
        MessageService,
        ConfirmationService,
      ],
    }).compileComponents();
  });

  it('creates the page', () => {
    const fixture = TestBed.createComponent(SignInPage);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the email, password and submit controls', async () => {
    const fixture = TestBed.createComponent(SignInPage);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('input[type="email"]')).toBeTruthy();
    expect(page.querySelector('input[type="password"]')).toBeTruthy();
    expect(page.querySelector('button[type="submit"]')?.textContent).toContain(
      '登录',
    );
  });

  it('shows the required messages when submitted empty', async () => {
    const fixture = TestBed.createComponent(SignInPage);
    await fixture.whenStable();
    const form = (fixture.nativeElement as HTMLElement).querySelector('form');

    form?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      '请输入邮箱地址。',
    );
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      '请输入密码。',
    );
  });
});
