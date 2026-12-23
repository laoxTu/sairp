import { describe, expect, it } from 'vitest';

import { graph, text } from './utils.js';

type Node = {
  key: string;
  dependencies?: string[];
};

const sort = (list: Node[]) =>
  graph.list.sort(
    list,
    (node) => node.key,
    (node) => node.dependencies,
  );

const keys = (list: Node[]) => sort(list).map((node) => node.key);

describe('graph.list.sort', () => {
  it('returns an empty array for an empty list', () => {
    expect(sort([])).toEqual([]);
  });

  it('keeps the original order when there are no dependencies', () => {
    const list: Node[] = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];

    expect(keys(list)).toEqual(['a', 'b', 'c']);
  });

  it('places dependencies before the nodes that depend on them', () => {
    const list: Node[] = [
      { key: 'c', dependencies: ['b'] },
      { key: 'b', dependencies: ['a'] },
      { key: 'a' },
    ];

    expect(keys(list)).toEqual(['a', 'b', 'c']);
  });

  it('throws when a dependency does not exist', () => {
    const list: Node[] = [{ key: 'a', dependencies: ['missing'] }];

    expect(() => sort(list)).toThrow(/invalid node/);
  });

  it('throws when there is a circular dependency', () => {
    const list: Node[] = [
      { key: 'a', dependencies: ['c'] },
      { key: 'b', dependencies: ['a'] },
      { key: 'c', dependencies: ['b'] },
    ];

    expect(() => sort(list)).toThrow(/circular dependency/);
  });

  it('text format', () => {
    expect(text.format('{name}', { name: 'a' })).toEqual('a');
    expect(text.format('{{name}}', { name: 'a' })).toEqual('{name}');
    expect(text.format('{{{name}}}', { name: 'a' })).toEqual('{a}');
  });
});
