export const roles = {
  id: $localize`:@@role:角色`,
  name: (name: string | { name: string }) => {
    name = typeof name === 'string' ? name : name.name;
    return $localize`:@@role-1:角色[${name}:name:]`;
  },
  manage: {
    title: $localize`:@@role-manage-title:角色与权限`,
    description: $localize`:@@role-manage-desc:管理所有的角色以及权限`,
  },
};
