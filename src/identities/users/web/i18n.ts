export const users = {
  id: $localize`:@@user:用户`,
  dict: {
    info: $localize`:@@user-info:用户信息`,
    changePassword: $localize`:@@change-password:修改密码`,
    currentPassword: $localize`:@@current-password:当前密码`,
    newPassword: $localize`:@@new-password:新密码`,
    confirmPassword: $localize`:@@confirm-password:确认新密码`,
    uploadAvatar: $localize`:@@upload-avatar:上传头像`,
    passwordChanged: $localize`:@@user-password-changed:密码已修改。`,
  },
  warn: {
    passwordMismatch: $localize`:@@warn-password_mismatch:两次输入的新密码不一致。`,
    passwordIncorrect: $localize`:@@warn-password_incorrect:当前密码不正确。`,
  },
  name: (name: string | { name: string | null; email: string }) => {
    name = typeof name === 'string' ? name : (name.name ?? name.email);
    return $localize`:@@user-1:用户[${name}:name:]`;
  },
  manage: {
    title: $localize`:@@user-manage-title:用户管理`,
    description: $localize`:@@user-manage-desc:创建用户以及配置用户的角色。`,
  },
};
