export const presets = {
  id: $localize`:@@preset:预设`,
  code: (code: string | { code: string }) => {
    if (typeof code !== 'string') code = code.code;
    return $localize`:@@model-1:模型[${code}:model:]`;
  },
  warn: {
    forbidCreateInRoot: $localize`:@@warn-preset-root-create:禁止在非预设目录创建项目`,
  },
};
