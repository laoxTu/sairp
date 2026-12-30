import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { editor } from 'monaco-editor';
import { EditorComponent } from 'ngx-monaco-editor-v2';
import { MenuItem } from 'primeng/api';
import { SplitterModule } from 'primeng/splitter';

import { ComponentBase } from '@/generals/web/components.js';
import { ThemeService } from '@/generals/web/theme/service.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';
import {
  positionDirection,
  positionFromDrag,
  SpaceItemView,
} from '@/spaces/web/trees/types.js';

import { SpaceEditorMember, SpaceEditorWindow } from './types.js';

const defaultOptions: editor.IStandaloneEditorConstructionOptions = {
  theme: 'vs',
};
@Component({
  selector: 'space-editor-window',
  templateUrl: './window.html',
  styleUrls: ['./window.css', './layout.css'],
  imports: [SplitterModule, NgComponentOutlet, EditorComponent, FormsModule],
})
export class SpaceEditorWindowComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly theme = inject(ThemeService);
  readonly input = input.required<SpaceEditorWindow>();

  readonly defaultAccessor: SpaceItemView = { value: '' };
  readonly options = computed(() => {
    const member = this.input().member();
    if (member) {
      const { item, field } = member;
      const {
        descriptor: { fields },
      } = item;
      const key = field();
      if (key && fields[key]) {
        return {
          ...fields[key].options(item),
          theme: this.theme.currentTheme.code === 'dark' ? 'vs-dark' : 'vs',
        };
      }
    }
    return defaultOptions;
  });

  readonly accessor = computed(() => {
    const member = this.input().member();
    if (member) {
      const {
        item: { fields },
        field,
      } = member;
      const key = field();
      const accessor = key ? fields()[key] : undefined;
      console.debug('accessor key', key, accessor);
      if (accessor) {
        return accessor;
      }
    }
    return this.defaultAccessor;
  });
  readonly cover = computed(() => {
    const target = this.service.session().drag()?.target();
    const window = this.input();
    if (
      target &&
      target.type === 'layout' &&
      target.layout === window.layout &&
      target.window === window
    ) {
      return positionDirection(target.position);
    }
    return undefined;
  });

  readonly line = computed(() => {
    const target = this.service.session().drag()?.target();
    if (target && target.type === 'window') {
      if (this.input() === target.window) {
        const members = this.input().members();
        if (!target.member) return members.length;
        const result = members.indexOf(target.member);
        return target.position.x > 0.5 ? result + 1 : result;
      }
    }
    return null;
  });

  getName(member: SpaceEditorMember) {
    return this.input().names()[member.node.path];
  }

  onEditorInit(editor: editor.IStandaloneCodeEditor) {
    console.log('Monaco Editor initialized:', editor);
    const dom = editor.getDomNode();

    if (!dom) return;
    const { clip } = this.service.session();
    const clear = () => {
      clip.set(null);
    };

    // Monaco 内部复制、剪切
    dom.addEventListener('copy', clear, true);
    dom.addEventListener('cut', clear, true);

    // Monaco 内部粘贴
    const paste = editor.onDidPaste(clear);

    editor.onDidDispose(() => {
      dom.removeEventListener('copy', clear, true);
      dom.removeEventListener('cut', clear, true);
      paste.dispose();
    });
  }

  onFieldClose(event: MouseEvent, field: string) {
    event.stopPropagation();
    this.input().member()?.item.delete(field);
  }

  onTabClick(event: MouseEvent, index: number) {
    event.stopPropagation();
    const window = this.input();
    const { area, editor } = this.service.session();
    area.set('editor');
    editor.set({ window });
    window.select(index);
  }

  onTabContextMenu(event: any, member: SpaceEditorMember) {
    const menuItems: MenuItem[] = [];
    this.service.generateTabMenu(menuItems, this.input(), member);
    this.service.elements?.().triggerMenu(event, menuItems);
  }

  onTabDragStart(event: DragEvent, member: SpaceEditorMember) {
    event.stopPropagation();
    this.service.session().drag.set({
      source: {
        type: 'editor',
        window: this.input(),
        members: [member],
      },
      target: signal(null),
    });

    event.dataTransfer!.effectAllowed = 'move';
    this.service.elements?.().triggerDrag(event, member.node.name);
  }

  onTabDragOver(event: DragEvent, member?: SpaceEditorMember) {
    event.preventDefault();
    event.stopPropagation();
    const window = this.input();
    if (!window.layout) return;
    this.service
      .session()
      .drag()
      ?.target.set({
        type: 'window',
        window,
        member,
        position: positionFromDrag(event),
      });
  }

  onTabClose(event: MouseEvent, member: SpaceEditorMember) {
    event.stopPropagation();
    this.input().delete((u) => u === member);
  }

  onFieldClick(event: MouseEvent, index?: number) {
    event.stopPropagation();
    this.service.session().area.set('editor');
    this.input().member()?.select(index);
  }
  onDragOver(event: DragEvent) {
    event.preventDefault();
    const window = this.input();
    if (!window.layout) return;
    this.service
      .session()
      .drag()
      ?.target.set({
        type: 'layout',
        window: window,
        layout: window.layout,
        position: positionFromDrag(event),
      });
  }
}
