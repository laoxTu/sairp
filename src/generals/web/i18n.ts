export const generals = {
  success: {
    create: (item: string) =>
      $localize`:@@success-create-1:已成功创建${item}:item:。`,
    delete: (item: string) =>
      $localize`:@@success-delete-1:已成功删除${item}:item:。`,
    update: (item: string) =>
      $localize`:@@success-update-1:已成功更新${item}:item:。`,
  },
  warn: {
    required: (field: string) =>
      $localize`:@@warn-required-1:必须输入${field}:field:。`,
    notFound: (item: string) =>
      $localize`:@@warn-not_found-1:未找到${item}:item:。`,
    invalidCode: $localize`:@@warn-invalid_code:编码只能包含字母、数字和下划线。`,
  },
  info: {
    select: (item: string) =>
      $localize`:@@info-select-1:请选择一个${item}:item:。`,
  },
  error: {
    unknownError: $localize`:@@unknown_error:未知的错误`,
  },
  confirm: {
    delete: (item: string) =>
      $localize`:@@confirm-delete-1:确定要删除${item}:item:吗？`,
    ensure: (action: string) =>
      $localize`:@@confirm-ensure-1:确定要${action}:action:吗？`,
  },
  dict: {
    cancel: $localize`:@@cancel:取消`,
    code: $localize`:@@code:编码`,
    content: $localize`:@@content:内容`,
    copy: $localize`:@@copy:复制`,
    create: $localize`:@@create:创建`,
    cut: $localize`:@@cut:剪切`,
    dashboard: $localize`:@@dashboard:仪表盘`,
    delete: $localize`:@@delete:删除`,
    ensure: $localize`:@@ensure:确认`,
    error: $localize`:@@error:错误`,
    file: $localize`:@@file:文件`,
    folder: $localize`:@@folder:文件夹`,
    homepage: $localize`:@@homepage:主页`,
    name: $localize`:@@name:名称`,
    paste: $localize`:@@paste:粘贴`,
    rename: $localize`:@@rename:重命名`,
    target: $localize`:@@target:目标`,
    update: $localize`:@@update:更新`,
    warn: $localize`:@@warn:警告`,
    tag: $localize`:@@tag:标签`,
    save: $localize`:@@save:保存`,
    type: $localize`:@@type:类型`,
    property: $localize`:@@property:属性`,
  },
  item: {
    new: (item: string) => $localize`:@@new-1:新建${item}:item:`,
    save: (item: string) => $localize`:@@save-1:保存${item}:item:`,
    edit: (item: string) => $localize`:@@edit-1:编辑${item}:item:`,
    open: (item: string) => $localize`:@@open-1:打开${item}:item:`,
    reload: (item: string) => $localize`:@@reload-1:重载${item}:item:`,
    update: (item: string) => $localize`:@@update-1:更新${item}:item:`,
    create: (item: string) => $localize`:@@create-1:创建${item}:item:`,
    delete: (item: string) => $localize`:@@delete-1:删除${item}:item:`,
    search: (item: string) => $localize`:@@search-1:搜索${item}:item:`,
  },
} as const;

export const password = {
  strength: {
    xw: $localize`:@@strength-xw:极弱`,
    wk: $localize`:@@strength-wk:较弱`,
    md: $localize`:@@strength-md:中等`,
    st: $localize`:@@strength-st:较强`,
    xs: $localize`:@@strength-xs:极强`,
  },
};
