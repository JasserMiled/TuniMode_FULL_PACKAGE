import type { CityNode } from "@/src/services/listingsClient";

export const flattenCityTree = (nodes: CityNode[]): CityNode[] => {
  const result: CityNode[] = [];
  const queue = [...nodes];

  while (queue.length > 0) {
    const node = queue.shift();
    if (!node) continue;
    result.push(node);
    if (node.children?.length) {
      queue.push(...node.children);
    }
  }

  return result;
};
