export const identities = {
  warn: {
    accountInvalid: $localize`:@@warn-account_invalid:邮箱或密码不正确。`,
    accountLocked: $localize`:@@warn-account_locked:您的账号已经锁定，请联系管理员。`,
    emailInvalid: $localize`:@@warn-email_invalid:邮箱格式不正确。`,
    passwordLength: $localize`:@@warn-password_length:密码长度至少为8位。`,
  },
  dict: {
    email: $localize`:@@email:邮箱`,
    password: $localize`:@@password:密码`,
    console: $localize`:@@console:控制台`,
    admin: $localize`:@@admin:管理员`,
    signout: $localize`:@@signout:登出`,
    signin: $localize`:@@signin:登入`,
    signup: $localize`:@@signup:注册`,
    locked: $localize`:@@locked:已锁定`,
    emailVerified: $localize`:@@email-verified:邮箱已校验`,
  },
  signin: {
    title: $localize`:@@identity-signin-title:登录您的 S-AIRP 账户`,
  },
  signup: {
    title: $localize`:@@identity-signup-title:注册您的 S-AIRP 账户`,
  },
} as const;

export * from '../roles/web/i18n.js';
export * from '../users/web/i18n.js';
