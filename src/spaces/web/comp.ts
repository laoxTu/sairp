import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';
import { RippleModule } from 'primeng/ripple';
import { SplitterModule } from 'primeng/splitter';

import { ComponentBase } from '@/generals/web/components.js';

import { SpaceEditorLayoutComponent } from './editors/layout.js';
import { SPACE_CONTEXT_SERVICE } from './service.js';
import { SpaceTreeFolderComponent } from './trees/folder.js';
import { selectTreeNode } from './trees/node.js';
import { positionFromDrag } from './trees/types.js';
import { SpaceEditorMember } from './types.js';

@Component({
  selector: 'space',
  templateUrl: `./comp.html`,
  styleUrls: ['./comp.css'],
  imports: [
    SpaceTreeFolderComponent,
    SpaceEditorLayoutComponent,
    ContextMenuModule,
    RippleModule,
    SplitterModule,
    ButtonModule,
  ],
})
export class SpaceComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);

  readonly contextMenu = viewChild<ContextMenu>('contextmenu');
  readonly dragPreview = viewChild<ElementRef<HTMLElement>>('dragPreview');
  readonly dragPreviewText = signal('');

  private menuItems: MenuItem[] = [];

  get root() {
    return this.service.session().folder;
  }
  get layout() {
    return this.service.session().layout;
  }
  constructor() {
    super();
    this.service.elements = () => ({
      triggerDrag: (event, text) => {
        if (!event.dataTransfer || !text) return;
        this.dragPreviewText.set(text);
        const element = this.dragPreview()?.nativeElement;
        if (element) {
          event.dataTransfer!.setDragImage(element, 0, 0);
        }
        this.dragPreviewText.set('');
      },
      triggerMenu: (event, menuItems) => {
        const cm = this.contextMenu();
        if (cm) {
          cm.target = event.currentTarget;
          cm.show(event);
          this.menuItems = menuItems;
        }
      },
    });
  }

  async onKeyDown(event: KeyboardEvent) {
    const shortcuts = this.service.shortcuts.filter(
      (s) =>
        (event.ctrlKey === s.ctrl || event.metaKey === s.ctrl) &&
        event.altKey === s.alt &&
        event.shiftKey === s.shift &&
        event.key.toLocaleLowerCase() === s.key,
    );
    for (const shortcut of shortcuts) {
      if (await shortcut.invoke()) return;
    }
  }

  onDragLeave(event: DragEvent) {
    event.stopPropagation();
    console.debug(`dragleave`);
    this.service.session().drag()?.target.set(null);
  }

  async onDrop(event: DragEvent) {
    event.stopPropagation();
    const { drag, editor } = this.service.session();
    const dragSession = drag();
    if (!dragSession) return;
    drag.set(null);

    const source = dragSession.source;
    const target = dragSession.target();
    if (!target) return;
    console.debug(`drop`, source, target);
    if (target.type === 'tree') {
      // 获取需要放置的文件夹
      const folder = this.service.getDropFolder(target);
      const [move, items] =
        source.type === 'tree'
          ? [true, source.nodes]
          : [false, source.members.map((u) => u.node)];
      await this.service.onTreeClipApply(folder, items, move);
      return;
    }

    if (target.type === 'window') {
      const {
        window,
        member,
        position: { x },
      } = target;

      // 拖动到tab上
      const index = () => {
        if (!member) return undefined;
        const index = window.members().indexOf(member);
        return x < 0.5 ? index : index + 1;
      };
      if (source.type === 'tree') {
        window.insert(
          await this.service.createEditorMembers(source.nodes),
          index(),
        );
      } else if (source.type === 'editor') {
        source.window.moveto(window, predicate(source.members), index());
      }
    } else if (target.type === 'layout') {
      const {
        layout,
        window,
        position: { x, y },
      } = target;
      const inRect = () => {
        return x < 0.9 && x > 0.1 && y < 0.9 && y > 0.1;
      };

      if (window) {
        const member = window.member();
        const index = () =>
          member ? window.members().indexOf(member) + 1 : undefined;

        const split = (members: SpaceEditorMember[]) => {
          const direction = x <= 0.1 || x >= 0.9 ? 'horizontal' : 'vertical';
          const before = direction === 'horizontal' ? x <= 0.1 : y <= 0.1;
          const position = layout.items().indexOf(window);
          const next = layout.createWindow(direction, before, position);
          next.insert(members);
          editor.set({
            window: next,
          });
        };

        editor.set({
          window,
        });
        if (source.type === 'tree') {
          const members = await this.service.createEditorMembers(source.nodes);
          if (inRect()) {
            window.insert(members, index());
          } else {
            split(members);
          }
        } else if (source.type === 'editor') {
          if (inRect()) {
            source.window.moveto(window, predicate(source.members), index());
          } else {
            split(source.members);
          }
        }
      } else {
        const window = layout.createWindow();
        if (source.type === 'tree') {
          const members = await this.service.createEditorMembers(source.nodes);
          window.insert(members);
        } else if (source.type === 'editor') {
          throw new Error('window not created');
        }
        editor.set({
          window,
        });
      }
    }

    function predicate(members: SpaceEditorMember[]) {
      const hash = new Set(members);
      return (u: SpaceEditorMember) => hash.has(u);
    }
  }

  onRootDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.service
      .session()
      .drag()
      ?.target.set({
        type: 'tree',
        position: positionFromDrag(event),
      });
  }

  onRootClick(_: MouseEvent) {
    const { folder, tree } = this.service.session();
    tree.set({
      current: folder,
      actives: new Set([folder]),
      name: false,
    });
  }

  onRootContextMenu(event: PointerEvent) {
    selectTreeNode(this.service, this.service.session().folder);
    const menuItems: MenuItem[] = [];
    this.service.generateTreeMenu(menuItems);
    this.service.elements?.().triggerMenu(event, menuItems);
  }

  /**
   * 用于创建文件按钮的菜单
   */
  onFileContextMenu(event: PointerEvent) {
    event.stopPropagation();
    const menuItems: MenuItem[] = [];
    this.service.generateFileMenu(menuItems);
    this.service.elements?.().triggerMenu(event, menuItems);
  }

  onFolderCreateClick(event: PointerEvent) {
    event.stopPropagation();
    this.service.onTreeFolderCreate();
  }

  onCollapseAllClick(event: PointerEvent) {
    event.stopPropagation();
    this.service.session().folder.collapseAll();
  }
}
