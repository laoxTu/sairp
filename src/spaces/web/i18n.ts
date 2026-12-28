export const spaces = {
  dict: {},
  warn: {
    copyTargetInvalid: $localize`:@@warn-space-invalid_copy_target:不可以复制到内部文件夹！`,
    existSameNameFile: $localize`:@@warn-duplicated_filename:当前文件夹已有重名文件。`,
    invalidDescriptor: (type: string) =>
      $localize`:@@warn-space-invalid_descriptor:未能找到相应类型目标${type}`,
  },
  info: {
    emptyContent: $localize`:@@info-space-content-span:你还没有打开任何文件，请打开一个文件。`,
  },
  confirm: {
    coverSameNameFile: $localize`:@@confirm-cover_file:是否覆盖所有同名文件？`,
  },
  close: {
    id: $localize`:@@close-tag:关闭标签`,
    other: $localize`:@@close-tag_other:关闭其它标签`,
    all: $localize`:@@close-tag_all:关闭所有标签`,
    left: $localize`:@@close-tag_left:关闭左侧标签`,
    right: $localize`:@@close-tag_right:关闭右侧标签`,
  },
};
