export const graph = {
  list: {
    sort<T>(
      list: T[],
      key: (t: T) => string,
      dependency: (t: T) => readonly string[] | undefined,
    ) {
      const visited = new Set<string>();
      // 1. 构建邻接表，并计算每个节点的入度（即有多少个前置依赖）
      const entries = list.map(
        (t): [string, { item: T; indegrees: number; adjacency: string[] }] => [
          key(t),
          {
            item: t,
            indegrees: 0,
            adjacency: [],
          },
        ],
      );
      const hashmap = new Map(entries);
      const results: T[] = [];

      // 填充依赖关系
      for (const [key, entry] of entries) {
        const depkeys = dependency(entry.item);
        if (!depkeys) continue;
        for (const depkey of depkeys) {
          const dep = hashmap.get(depkey);
          // 防止引用了不存在的组件
          if (!dep)
            throw new Error(
              `graph.list.sort: "${key}" depends on invalid node "${depkey}".`,
            );
          // dep 指向 key (dep 完成后才能执行 key)
          dep.adjacency.push(key);
          // key 的入度增加
          entry.indegrees++;
        }
      }

      // 2. 找出所有入度为 0 的节点作为起始队列
      const queue: string[] = [];
      for (const [key, entry] of entries) {
        if (entry.indegrees === 0) {
          queue.push(key);
        }
      }

      // 3. 广度优先遍历处理队列
      for (let i = 0; i < queue.length; i++) {
        const key = queue[i];
        // 防止重复添加（某些实现中可能存在冗余边，这是一种防御性保护）
        if (visited.has(key)) continue;
        visited.add(key);
        const current = hashmap.get(key)!;
        results.push(current.item);

        // 遍历当前节点的所有后继节点（即依赖于 current 的组件）
        for (const neighborKey of current.adjacency) {
          const neighbor = hashmap.get(neighborKey)!;
          neighbor.indegrees--;

          // 当后继节点的前置依赖全部满足时，入队
          if (neighbor.indegrees === 0) {
            queue.push(neighborKey);
          }
        }
      }

      // 4. 循环依赖检测：如果排序结果数量不等于总节点数，说明存在环
      if (results.length !== entries.length) {
        const remaining = entries
          .filter(([key]) => !visited.has(key))
          .map(([key]) => key);
        throw new Error(
          `graph.list.sort: circular dependency detected: ${remaining.join(', ')}`,
        );
      }

      return results;
    },
  },
};

export const math = {
  clamp(value: number, min: number, max: number) {
    return value < min ? min : value > max ? max : value;
  },
};

export const array = {
  select<T>(arr: T[], index: number) {
    console.debug(`select ${index}`);
    if (!arr.length) return undefined;
    index = math.clamp(index, 0, arr.length - 1);
    return arr.at(index);
  },
  separate<T>(arr: T[], predicate: (t: T, i: number) => boolean) {
    const origins: T[] = [];
    const targets: T[] = [];
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (predicate(item, i)) {
        targets.push(item);
      } else {
        origins.push(item);
      }
    }
    return { origins, targets };
  },
  insert<T>(arr: T[], values: T[], position?: number) {
    const l = arr.length;
    const i = math.clamp(position ?? l, 0, l);
    arr.splice(i, 0, ...values);
    return arr;
  },
};

export const text = {
  format(template: string, data: Record<string, any>) {
    return template.replace(/{{|}}|{([^{}]+)}/g, (match, key) => {
      switch (match) {
        case '{{':
          return '{';
        case '}}':
          return '}';
        default:
          return key in data ? String(data[key]) : match;
      }
    });
  },
};

export const check = {
  notNull<T>(t: T | null | undefined, name: string) {
    if (!t) throw new Error(`${name} should not be null.`);
    return t;
  },
};
