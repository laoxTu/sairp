import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { Menu, MenuModule } from 'primeng/menu';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';

import { ComponentBase } from '@/generals/web/components/index.js';

export type RoleStatus = 'active' | 'terminated' | 'waiting';

interface RoleMember {
  label: string;
  background: string;
  color: string;
}

interface RoleRow {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  members: RoleMember[];
  memberTotal: number;
  createdAt: string;
  status: RoleStatus;
}

interface RoleDraft {
  name: string;
  code: string;
  description: string;
  status: RoleStatus;
}

const statusMeta: Record<RoleStatus, { label: string; pill: string }> = {
  active: { label: $localize`启用`, pill: 'role-status--active' },
  terminated: { label: $localize`已停用`, pill: 'role-status--terminated' },
  waiting: { label: $localize`待审核`, pill: 'role-status--waiting' },
};

const avatarColors = [
  { background: '#EDE9FE', color: '#6D28D9' },
  { background: '#DBEAFE', color: '#1D4ED8' },
  { background: '#DCFCE7', color: '#15803D' },
  { background: '#FEF3C7', color: '#B45309' },
  { background: '#FCE7F3', color: '#BE185D' },
  { background: '#E0F2FE', color: '#0369A1' },
];

/** Builds the overlapping avatar group shown in the "users" column. */
function members(...labels: string[]): RoleMember[] {
  return labels.map((label, index) => ({
    label,
    ...avatarColors[index % avatarColors.length],
  }));
}

/**
 * Demo data. Replace with `POST /api/role/list` once the list endpoint returns
 * the user and status summaries this screen renders.
 */
const initialRoles: RoleRow[] = [
  {
    id: 'role-admin',
    name: '系统管理员',
    code: 'admin',
    description: '拥有系统全部权限',
    icon: 'pi pi-shield',
    members: members('陈', '林', '王', '李'),
    memberTotal: 342,
    createdAt: '2024-01-15',
    status: 'active',
  },
  {
    id: 'role-sales',
    name: '销售经理',
    code: 'sales_manager',
    description: '仅访问销售相关数据',
    icon: 'pi pi-user',
    members: members('张', '赵'),
    memberTotal: 58,
    createdAt: '2024-01-15',
    status: 'active',
  },
  {
    id: 'role-contractor',
    name: '外部顾问',
    code: 'contractor',
    description: '可访问合同详情',
    icon: 'pi pi-briefcase',
    members: members('周', '吴', '郑', '孙'),
    memberTotal: 12,
    createdAt: '2024-01-15',
    status: 'terminated',
  },
  {
    id: 'role-worker',
    name: '普通员工',
    code: 'worker',
    description: '工作台与日常办公访问',
    icon: 'pi pi-id-card',
    members: members('冯', '褚', '卫', '蒋'),
    memberTotal: 96,
    createdAt: '2024-01-15',
    status: 'waiting',
  },
  {
    id: 'role-finance',
    name: '财务管理员',
    code: 'finance_admin',
    description: '财务与结算数据访问',
    icon: 'pi pi-chart-bar',
    members: members('沈', '韩', '杨', '朱'),
    memberTotal: 24,
    createdAt: '2024-01-15',
    status: 'active',
  },
  {
    id: 'role-support',
    name: '客户支持',
    code: 'support_agent',
    description: '工单与客户资料访问',
    icon: 'pi pi-headphones',
    members: members('秦', '许', '何', '吕'),
    memberTotal: 37,
    createdAt: '2024-01-15',
    status: 'active',
  },
  {
    id: 'role-auditor',
    name: '审计员',
    code: 'auditor',
    description: '只读审计与日志访问',
    icon: 'pi pi-eye',
    members: members('施', '孔', '曹'),
    memberTotal: 15,
    createdAt: '2024-01-15',
    status: 'active',
  },
  {
    id: 'role-viewer',
    name: '只读访客',
    code: 'viewer',
    description: '仅查看公开信息',
    icon: 'pi pi-users',
    members: members('严', '华', '金', '魏'),
    memberTotal: 8,
    createdAt: '2024-01-15',
    status: 'active',
  },
];

@Component({
  imports: [
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    MenuModule,
    AvatarModule,
    SelectModule,
    TextareaModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
  ],
  selector: 'main',
  host: {
    class: 'flex-1 w-full flex',
  },
  templateUrl: './page.html',
  styleUrl: './page.css',
})
export class UserManagePage extends ComponentBase {
  protected readonly statusOptions = (
    Object.keys(statusMeta) as RoleStatus[]
  ).map((value) => ({
    label: statusMeta[value].label,
    value,
  }));

  protected readonly search = signal('');
  protected readonly selection = signal<RoleRow[]>([]);
  protected readonly roles = signal<RoleRow[]>(initialRoles);
  protected readonly summary = signal({
    totalRoles: 24,
    assignedUsers: 156,
    pendingReviews: 3,
  });

  protected readonly rows = computed(() => {
    const keyword = this.search().trim().toLocaleLowerCase();
    if (!keyword) return this.roles();
    return this.roles().filter((role) =>
      [role.name, role.code, role.description].some((text) =>
        text.toLocaleLowerCase().includes(keyword),
      ),
    );
  });

  protected readonly stats = computed(() => {
    const summary = this.summary();
    return [
      {
        label: $localize`角色总数`,
        value: summary.totalRoles,
        icon: 'pi pi-shield',
      },
      {
        label: $localize`已分配用户`,
        value: summary.assignedUsers,
        icon: 'pi pi-users',
      },
      {
        label: $localize`待审核`,
        value: summary.pendingReviews,
        icon: 'pi pi-clock',
      },
    ];
  });

  protected readonly dialogVisible = signal(false);
  protected readonly editing = signal<RoleRow | null>(null);
  protected readonly dialogTitle = computed(() =>
    this.editing() ? $localize`编辑角色` : $localize`新建角色`,
  );
  protected readonly saveLabel = computed(() =>
    this.editing() ? $localize`保存` : $localize`创建角色`,
  );

  /** Two-way bound through `ngModel` inside the dialog. */
  protected draft: RoleDraft = this.emptyDraft();

  protected readonly activeRole = signal<RoleRow | null>(null);
  protected readonly rowMenuItems = computed<MenuItem[]>(() => {
    const role = this.activeRole();
    if (!role) return [];
    return [
      {
        label: $localize`编辑角色`,
        icon: 'pi pi-pencil',
        command: () => this.edit(role),
      },
      {
        label: $localize`复制角色`,
        icon: 'pi pi-copy',
        command: () => this.duplicate(role),
      },
      { separator: true },
      {
        label: $localize`删除角色`,
        icon: 'pi pi-trash',
        command: () => this.remove(role),
      },
    ];
  });

  protected statusOf(status: RoleStatus) {
    return statusMeta[status];
  }

  protected isSelected(role: RoleRow) {
    return this.selection().some((item) => item.id === role.id);
  }

  protected onSearch(event: Event) {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected openRowMenu(event: MouseEvent, role: RoleRow, menu: Menu) {
    this.activeRole.set(role);
    menu.toggle(event);
  }

  protected openCreate() {
    this.editing.set(null);
    this.draft = this.emptyDraft();
    this.dialogVisible.set(true);
  }

  protected edit(role: RoleRow) {
    this.editing.set(role);
    this.draft = {
      name: role.name,
      code: role.code,
      description: role.description,
      status: role.status,
    };
    this.dialogVisible.set(true);
  }

  protected duplicate(role: RoleRow) {
    const copy: RoleRow = {
      ...role,
      id: crypto.randomUUID(),
      name: $localize`${role.name}（副本）`,
      code: `${role.code}_copy`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this.roles.update((roles) => [copy, ...roles]);
    this.summary.update((summary) => ({
      ...summary,
      totalRoles: summary.totalRoles + 1,
    }));
    this.toast.add({
      severity: 'success',
      summary: $localize`已复制`,
      detail: $localize`已创建「${copy.name}」。`,
    });
  }

  protected remove(role: RoleRow) {
    this.roles.update((roles) => roles.filter((item) => item.id !== role.id));
    this.selection.update((selection) =>
      selection.filter((item) => item.id !== role.id),
    );
    this.summary.update((summary) => ({
      ...summary,
      totalRoles: Math.max(0, summary.totalRoles - 1),
    }));
    this.toast.add({
      severity: 'success',
      summary: $localize`已删除`,
      detail: $localize`角色「${role.name}」已删除。`,
    });
  }

  protected save() {
    const name = this.draft.name.trim();
    const code = this.draft.code.trim();
    if (!name || !code) {
      this.toast.add({
        severity: 'warn',
        summary: $localize`请填写完整`,
        detail: $localize`角色名称与角色标识不能为空。`,
      });
      return;
    }

    const description = this.draft.description.trim();
    const editing = this.editing();
    if (editing) {
      this.roles.update((roles) =>
        roles.map((role) =>
          role.id === editing.id
            ? { ...role, name, code, description, status: this.draft.status }
            : role,
        ),
      );
      this.toast.add({
        severity: 'success',
        summary: $localize`已保存`,
        detail: $localize`角色「${name}」已更新。`,
      });
    } else {
      const created: RoleRow = {
        id: crypto.randomUUID(),
        name,
        code,
        description: description || $localize`暂无描述`,
        icon: 'pi pi-user',
        members: members('新', '用', '户'),
        memberTotal: 0,
        createdAt: new Date().toISOString().slice(0, 10),
        status: this.draft.status,
      };
      this.roles.update((roles) => [created, ...roles]);
      this.summary.update((summary) => ({
        ...summary,
        totalRoles: summary.totalRoles + 1,
      }));
      this.toast.add({
        severity: 'success',
        summary: $localize`已创建`,
        detail: $localize`角色「${name}」已创建。`,
      });
    }
    this.dialogVisible.set(false);
  }

  protected quickAction(kind: 'template' | 'import') {
    this.toast.add({
      severity: 'info',
      summary: $localize`快速操作`,
      detail:
        kind === 'template'
          ? $localize`角色模板功能即将上线。`
          : $localize`CSV 导入功能即将上线。`,
    });
  }

  protected exportRoles() {
    const header = [
      $localize`角色名称`,
      $localize`角色标识`,
      $localize`描述`,
      $localize`用户数`,
      $localize`创建时间`,
      $localize`当前状态`,
    ];
    const lines = this.rows().map((role) => [
      role.name,
      role.code,
      role.description,
      String(role.memberTotal),
      role.createdAt,
      statusMeta[role.status].label,
    ]);
    const csv = [header, ...lines]
      .map((cells) =>
        cells.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','),
      )
      .join('\r\n');

    // A BOM keeps Excel from mangling the Chinese column names.
    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'roles.csv';
    link.click();
    URL.revokeObjectURL(url);

    this.toast.add({
      severity: 'success',
      summary: $localize`已导出`,
      detail: $localize`当前 ${this.rows().length} 个角色已导出为 CSV。`,
    });
  }

  private emptyDraft(): RoleDraft {
    return { name: '', code: '', description: '', status: 'active' };
  }
}
