const express = require("express");
const db = require("../db");
const { authRequired, requireRole } = require("../middleware/auth");
const supportPanelConfig = require("../config/supportPanel");

const router = express.Router();

const identifierPattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

const quoteIdentifier = (value) => `"${value.replace(/"/g, '""')}"`;

const normalizeRole = (role) => String(role || "").toLowerCase();

const getAllowedTablesForRole = (role) => {
  const normalizedRole = normalizeRole(role);
  const roleConfig = supportPanelConfig.roles[normalizedRole];
  return roleConfig?.tables ?? [];
};

const getTableConfig = (table) => supportPanelConfig.tables[table] ?? null;
const normalizeEditableColumns = (tableConfig, filteredColumns, role) => {
  const allowedColumns = new Set(filteredColumns.map((column) => column.name));
  const normalizedRole = normalizeRole(role);
  const roleEditable =
    tableConfig.editableColumnsByRole?.[normalizedRole] ?? tableConfig.editableColumns ?? [];
  const editable = roleEditable.filter((column) => allowedColumns.has(column));

  return editable;
};

const fetchTableColumns = async (table) => {
  const result = await db.query(
    `
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position
    `,
    [table]
  );

  return result.rows.map((row) => ({
    name: row.column_name,
    dataType: row.data_type,
    isNullable: row.is_nullable === "YES",
  }));
};

const filterColumns = (tableConfig, availableColumns) => {
  const availableSet = new Set(availableColumns.map((column) => column.name));
  const sensitiveSet = new Set(tableConfig.sensitiveColumns ?? []);
  const whitelist = tableConfig.columns.filter((column) => availableSet.has(column));

  return whitelist
    .filter((column) => !sensitiveSet.has(column))
    .map((column) => ({
      name: column,
      dataType:
        availableColumns.find((available) => available.name === column)?.dataType ?? "",
      isNullable:
        availableColumns.find((available) => available.name === column)?.isNullable ?? true,
      isSearchable: (tableConfig.searchableColumns ?? []).includes(column),
      isSortable: (tableConfig.sortableColumns ?? []).includes(column),
    }));
};

const normalizeColumnSelection = (requestedColumns, tableConfig, filteredColumns) => {
  const columnSet = new Set(filteredColumns.map((column) => column.name));
  const requestedList = requestedColumns
    .map((column) => column.trim())
    .filter(Boolean)
    .filter((column) => columnSet.has(column));

  if (requestedList.length) {
    return requestedList;
  }

  const defaultColumns = (tableConfig.defaultColumns ?? []).filter((column) =>
    columnSet.has(column)
  );

  return defaultColumns.length ? defaultColumns : Array.from(columnSet);
};

const buildSearchClause = (search, tableConfig, filteredColumns, values) => {
  if (!search) return "";

  const searchable = new Set(tableConfig.searchableColumns ?? []);
  const allowedColumns = filteredColumns
    .map((column) => column.name)
    .filter((column) => searchable.has(column));

  if (!allowedColumns.length) return "";

  const clauses = allowedColumns.map((column) => {
    values.push(`%${search}%`);
    return `CAST(${quoteIdentifier(column)} AS TEXT) ILIKE $${values.length}`;
  });

  return clauses.length ? `WHERE (${clauses.join(" OR ")})` : "";
};

const buildSortClause = (sortBy, sortDir, tableConfig, filteredColumns) => {
  const allowedSort = new Set(tableConfig.sortableColumns ?? []);
  const allowedColumns = new Set(filteredColumns.map((column) => column.name));
  const requested = sortBy && allowedSort.has(sortBy) && allowedColumns.has(sortBy) ? sortBy : null;
  const defaultSort =
    tableConfig.sortableColumns?.find((column) => allowedColumns.has(column)) ??
    filteredColumns[0]?.name ??
    null;
  const column = requested ?? defaultSort;

  if (!column) return "";

  const direction = sortDir && String(sortDir).toLowerCase() === "asc" ? "ASC" : "DESC";
  return `ORDER BY ${quoteIdentifier(column)} ${direction}`;
};

const parseColumnValue = (value, columnMeta) => {
  const dataType = String(columnMeta?.dataType ?? "").toLowerCase();
  const isNullable = Boolean(columnMeta?.isNullable);
  const normalizedValue =
    value === "" || value === undefined ? null : value === null ? null : value;

  if (normalizedValue === null) {
    if (!isNullable) {
      return { error: "Cette colonne ne peut pas être vide." };
    }
    return { value: null };
  }

  if (dataType === "boolean") {
    if (typeof normalizedValue === "boolean") {
      return { value: normalizedValue };
    }
    if (typeof normalizedValue === "string") {
      const lowered = normalizedValue.toLowerCase();
      if (lowered === "true") return { value: true };
      if (lowered === "false") return { value: false };
    }
    return { error: "Valeur booléenne invalide." };
  }

  if (["integer", "bigint", "smallint"].includes(dataType)) {
    const numeric = Number(normalizedValue);
    if (!Number.isFinite(numeric) || !Number.isInteger(numeric)) {
      return { error: "Valeur entière invalide." };
    }
    return { value: numeric };
  }

  if (["numeric", "decimal", "real", "double precision"].includes(dataType)) {
    const numeric = Number(normalizedValue);
    if (!Number.isFinite(numeric)) {
      return { error: "Valeur numérique invalide." };
    }
    return { value: numeric };
  }

  return { value: String(normalizedValue) };
};

router.use(authRequired, requireRole("admin", "support", "superadmin", "finance", "readonly"));

router.get("/metadata", async (req, res) => {
  try {
    const allowedTables = getAllowedTablesForRole(req.user?.role);
    const tables = [];

    for (const table of allowedTables) {
      if (!identifierPattern.test(table)) continue;
      const tableConfig = getTableConfig(table);
      if (!tableConfig) continue;

      const availableColumns = await fetchTableColumns(table);
      const filteredColumns = filterColumns(tableConfig, availableColumns);
      if (!filteredColumns.length) continue;

      tables.push({
        name: table,
        label: tableConfig.label ?? table,
        primaryKey: tableConfig.primaryKey ?? "id",
        columns: filteredColumns,
        defaultColumns: normalizeColumnSelection([], tableConfig, filteredColumns),
        editableColumns: normalizeEditableColumns(
          tableConfig,
          filteredColumns,
          req.user?.role
        ),
      });
    }

    return res.json({ tables });
  } catch (err) {
    console.error("Support panel metadata error", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

router.get("/data", async (req, res) => {
  try {
    const table = String(req.query.table || "").trim();
    if (!table || !identifierPattern.test(table)) {
      return res.status(400).json({ message: "Table invalide" });
    }

    const allowedTables = getAllowedTablesForRole(req.user?.role);
    if (!allowedTables.includes(table)) {
      return res.status(403).json({ message: "Accès refusé à cette table" });
    }

    const tableConfig = getTableConfig(table);
    if (!tableConfig) {
      return res.status(404).json({ message: "Table non autorisée" });
    }

    const availableColumns = await fetchTableColumns(table);
    const filteredColumns = filterColumns(tableConfig, availableColumns);
    if (!filteredColumns.length) {
      return res.status(404).json({ message: "Aucune colonne autorisée" });
    }

    const requestedColumns = String(req.query.columns || "")
      .split(",")
      .map((column) => column.trim())
      .filter(Boolean);

    const selectedColumns = normalizeColumnSelection(
      requestedColumns,
      tableConfig,
      filteredColumns
    );

    const selectColumnsSql = selectedColumns
      .filter((column) => identifierPattern.test(column))
      .map((column) => quoteIdentifier(column))
      .join(", ");

    if (!selectColumnsSql) {
      return res.status(400).json({ message: "Sélection de colonnes invalide" });
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(req.query.pageSize) || 20, 1), 100);
    const offset = (page - 1) * pageSize;

    const search = String(req.query.search || "").trim();
    const values = [];
    const whereClause = buildSearchClause(search, tableConfig, filteredColumns, values);
    const sortClause = buildSortClause(
      String(req.query.sortBy || "").trim(),
      String(req.query.sortDir || "").trim(),
      tableConfig,
      filteredColumns
    );

    values.push(pageSize);
    values.push(offset);

    const dataQuery = `
      SELECT ${selectColumnsSql}
      FROM ${quoteIdentifier(table)}
      ${whereClause}
      ${sortClause}
      LIMIT $${values.length - 1}
      OFFSET $${values.length}
    `;

    const countValues = [];
    const countWhere = buildSearchClause(search, tableConfig, filteredColumns, countValues);
    const countQuery = `
      SELECT COUNT(*)::INT AS total
      FROM ${quoteIdentifier(table)}
      ${countWhere}
    `;

    const [dataResult, countResult] = await Promise.all([
      db.query(dataQuery, values),
      db.query(countQuery, countValues),
    ]);

    return res.json({
      table,
      columns: selectedColumns,
      rows: dataResult.rows,
      total: Number(countResult.rows[0]?.total ?? 0),
      page,
      pageSize,
    });
  } catch (err) {
    console.error("Support panel data error", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

router.patch("/update", async (req, res) => {
  try {
    const role = normalizeRole(req.user?.role);
    if (!["admin", "support", "superadmin"].includes(role)) {
      return res.status(403).json({ message: "Accès refusé à cette action" });
    }

    const table = String(req.body.table || "").trim();
    const column = String(req.body.column || "").trim();
    const id = req.body.id;

    if (!table || !identifierPattern.test(table)) {
      return res.status(400).json({ message: "Table invalide" });
    }
    if (!column || !identifierPattern.test(column)) {
      return res.status(400).json({ message: "Colonne invalide" });
    }
    if (id === undefined || id === null || id === "") {
      return res.status(400).json({ message: "Identifiant invalide" });
    }

    const allowedTables = getAllowedTablesForRole(req.user?.role);
    if (!allowedTables.includes(table)) {
      return res.status(403).json({ message: "Accès refusé à cette table" });
    }

    const tableConfig = getTableConfig(table);
    if (!tableConfig) {
      return res.status(404).json({ message: "Table non autorisée" });
    }

    const primaryKey = tableConfig.primaryKey ?? "id";
    if (!identifierPattern.test(primaryKey)) {
      return res.status(400).json({ message: "Clé primaire invalide" });
    }

    const availableColumns = await fetchTableColumns(table);
    const filteredColumns = filterColumns(tableConfig, availableColumns);
    const editableColumns = normalizeEditableColumns(tableConfig, filteredColumns, role);
    if (!editableColumns.includes(column)) {
      return res.status(403).json({ message: "Colonne non modifiable" });
    }

    const columnMeta = filteredColumns.find((meta) => meta.name === column);
    if (!columnMeta) {
      return res.status(404).json({ message: "Colonne inconnue" });
    }

    const parsed = parseColumnValue(req.body.value, columnMeta);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }

    const updateQuery = `
      UPDATE ${quoteIdentifier(table)}
      SET ${quoteIdentifier(column)} = $1
      WHERE ${quoteIdentifier(primaryKey)} = $2
      RETURNING ${quoteIdentifier(primaryKey)} AS id
    `;

    const result = await db.query(updateQuery, [parsed.value, id]);
    if (!result.rowCount) {
      return res.status(404).json({ message: "Ligne introuvable" });
    }

    return res.json({
      table,
      column,
      value: parsed.value,
      id: result.rows[0]?.id ?? id,
    });
  } catch (err) {
    console.error("Support panel update error", err);
    return res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
