export const isIntegerType = (dataType?: string) =>
  ["integer", "bigint", "smallint"].includes((dataType ?? "").toLowerCase());

export const isNumericType = (dataType?: string) =>
  ["numeric", "decimal", "real", "double precision"].includes(
    (dataType ?? "").toLowerCase()
  );

export const isBooleanType = (dataType?: string) =>
  (dataType ?? "").toLowerCase() === "boolean";
