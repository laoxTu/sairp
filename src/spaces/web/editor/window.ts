import { NgComponentOutlet } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorComponent } from 'ngx-monaco-editor-v2';
import { SplitterModule } from 'primeng/splitter';

import { ComponentBase } from '@/generals/web/components.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';
import {
  CodeEditor,
  SpaceEditorMember,
  SpaceEditorMemberView,
  SpaceEditorWindow,
  SpacePosition,
} from '@/spaces/web/types.js';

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
    this.input().editor = editor;
  }

  onTabClick(event: MouseEvent, member: SpaceEditorMember) {
    void this.service.clickEditor(event, this.input(), member);
  }

  onTabDragStart(event: DragEvent, member: SpaceEditorMember) {
    void this.service.setDragSource(event, {
      type: 'editor',
      window: this.input(),
      member,
    });
  }

  onTabDragOver(event: DragEvent, member: SpaceEditorMember) {
    const p = 0.1;
    const element = event.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const position: SpacePosition | null =
      ratio < p ? 'left' : ratio > 1 - p ? 'right' : null;
    void this.service.setDropTarget(event, member, position);
  }

  onTabClose(event: MouseEvent, member: SpaceEditorMember) {
    void this.service.deleteMember(this.input(), member);
  }

  onViewClick(event: MouseEvent, view: SpaceEditorMemberView | null) {
    const window = this.input();
    void this.service.clickEditor(event, window, window.member, view);
  }

  onViewDragOver(event: DragEvent) {
    const p = 0.1;
    const element = event.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();
    const h = (event.clientX - rect.left) / rect.width;
    const v = (event.clientY - rect.top) / rect.height;
    let position: SpacePosition | null = null;
    if (h < p) position = 'left';
    else if (h > 1 - p) position = 'right';
    else if (v < p) position = 'top';
    else if (v > 1 - p) position = 'bottom';

    void this.service.setDropTarget(event, this.input(), position);
  }
}
