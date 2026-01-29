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

export const findCityPath = (
  nodes: CityNode[],
  targetId: number,
  trail: CityNode[] = []
): CityNode[] | null => {
  const normalizedTarget = Number(targetId);
  for (const node of nodes) {
    const nodeId = Number(node.id);
    if (Number.isFinite(nodeId) && nodeId === normalizedTarget) return [...trail, node];
    if (node.children?.length) {
      const found = findCityPath(node.children, targetId, [...trail, node]);
      if (found) return found;
    }
  }
  return null;
};
