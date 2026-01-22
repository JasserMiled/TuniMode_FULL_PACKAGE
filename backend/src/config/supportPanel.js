const supportPanelConfig = {
  roles: {
    superadmin: {
      tables: ["users", "listings", "orders"],
    },
    admin: {
      tables: ["users", "listings", "orders"],
    },
    support: {
      tables: ["users", "listings"],
    },
    finance: {
      tables: ["orders"],
    },
    readonly: {
      tables: ["users", "listings"],
    },
  },
  tables: {
    users: {
      label: "Utilisateurs",
      columns: [
        "id",
        "email",
        "first_name",
        "last_name",
        "phone",
        "role",
        "is_blocked",
        "created_at",
        "updated_at",
      ],
      defaultColumns: [
        "id",
        "email",
        "first_name",
        "last_name",
        "role",
        "created_at",
      ],
      searchableColumns: ["email", "first_name", "last_name", "phone"],
      sortableColumns: ["id", "email", "role", "created_at", "updated_at"],
      sensitiveColumns: ["password_hash", "address"],
    },
    listings: {
      label: "Annonces",
      columns: [
        "id",
        "seller_id",
        "title",
        "price",
        "gender",
        "condition",
        "category_id",
        "city",
        "status",
        "created_at",
        "updated_at",
      ],
      defaultColumns: ["id", "title", "price", "status", "created_at"],
      searchableColumns: ["title", "description", "city"],
      sortableColumns: ["id", "price", "status", "created_at", "updated_at"],
      sensitiveColumns: [],
    },
    orders: {
      label: "Commandes",
      columns: [
        "id",
        "buyer_id",
        "seller_id",
        "listing_id",
        "listing_title",
        "total_amount",
        "order_type",
        "reception_mode",
        "status",
        "created_at",
        "updated_at",
      ],
      defaultColumns: [
        "id",
        "buyer_id",
        "seller_id",
        "listing_title",
        "total_amount",
        "status",
        "created_at",
      ],
      searchableColumns: ["listing_title", "reference"],
      sortableColumns: ["id", "total_amount", "status", "created_at", "updated_at"],
      sensitiveColumns: ["shipping_address", "phone"],
    },
  },
};

module.exports = supportPanelConfig;
