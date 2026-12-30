export const models = {
  id: $localize`:@@model:模型`,
  dict: {
    secret: $localize`:@@secret:密钥`,
    assistant: $localize`:@@assistant:AI`,
  },
  name: (name: string | { name: string }) => {
    if (typeof name !== 'string') name = name.name;
    return $localize`:@@model-1:模型[${name}:model:]`;
  },
  manage: {
    title: $localize`:@@model-manage-title:模型管理`,
    description: $localize`:@@model-manage-desc:创建配置模型以及管理你的密钥`,
  },
};
