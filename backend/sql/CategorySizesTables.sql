CREATE TABLE categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    parent_id INTEGER,
    FOREIGN KEY (parent_id)
        REFERENCES categories(id)
        ON DELETE SET NULL
);

CREATE TABLE sizes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL UNIQUE
);

CREATE TABLE category_size (
    category_id INTEGER NOT NULL,
    size_id INTEGER NOT NULL,
    PRIMARY KEY (category_id, size_id),
    FOREIGN KEY (category_id)
        REFERENCES categories(id)
        ON DELETE CASCADE,
    FOREIGN KEY (size_id)
        REFERENCES sizes(id)
        ON DELETE CASCADE
);
