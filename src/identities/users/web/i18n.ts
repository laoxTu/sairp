export const users = {
  id: $localize`:@@user:用户`,
  dict: { info: $localize`:@@user-info:用户信息` },
  name: (name: string | { name: string | null; email: string }) => {
    name = typeof name === 'string' ? name : (name.name ?? name.email);
    return $localize`:@@user-1:用户[${name}:name:]`;
  },
  manage: {
    title: $localize`:@@user-manage-title:用户管理`,
    description: $localize`:@@user-manage-desc:创建用户以及配置用户的角色。`,
  },
};
