import { NgComponentOutlet } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorComponent } from 'ngx-monaco-editor-v2';
import { MenuItem } from 'primeng/api';
import { SplitterModule } from 'primeng/splitter';

import { ComponentBase } from '@/generals/web/components.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';

import { CodeEditor, SpaceEditorMember, SpaceEditorWindow } from './types.js';

@Component({
  selector: 'space-editor-window',
  templateUrl: './window.html',
  styleUrls: ['./window.css'],
  imports: [SplitterModule, NgComponentOutlet, EditorComponent, FormsModule],
})
export class SpaceEditorWindowComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly input = input.required<SpaceEditorWindow>();

  onEditorInit(editor: CodeEditor) {
    // 注意：此方法应仅对每个 Editor 实例执行一次，避免重复注册事件监听器。
    this.input().editor = editor;
    const dom = editor.getDomNode()!;

    const clear = () => {
      this.service.clipSession.set(null);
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

  onTabClick(event: MouseEvent, index: number) {
    event.stopPropagation();
    const window = this.input();
    this.service.area.set('editor');
    this.service.editorSession.set({ window });
    window.select(index);
  }

  onTabContextMenu(event: any, member: SpaceEditorMember) {
    const menuItems: MenuItem[] = [];
    this.service.generateTabMenu(menuItems, this.input(), member);
    this.service.elements?.().triggerMenu(event, menuItems);
  }

  onTabDragStart(event: DragEvent, member: SpaceEditorMember) {
    this.service.dragSession.set({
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

  onTabDragOver(event: DragEvent, member: SpaceEditorMember) {
    this.service.setDropTarget(event, {
      type: 'editor',
      window: this.input(),
      member,
    });
  }

  onTabClose(event: MouseEvent, member: SpaceEditorMember) {
    const window = this.input();
    window.delete([member]);
  }

  onViewClick(event: MouseEvent, index: number | null) {
    event.stopPropagation();
    const window = this.input();
    this.service.area.set('editor');
    window.member.select(index);
  }

  onViewDragOver(event: DragEvent) {
    this.service.setDropTarget(event, {
      type: 'editor',
      window: this.input(),
    });
  }
}
