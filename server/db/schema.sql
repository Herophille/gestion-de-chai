PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS ref_valeur (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    type    TEXT NOT NULL,
    valeur  TEXT NOT NULL,
    UNIQUE (type, valeur)
);

CREATE TABLE IF NOT EXISTS salle (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    nom   TEXT NOT NULL,
    code  TEXT NOT NULL UNIQUE CHECK (length(code) = 2)
);

CREATE TABLE IF NOT EXISTS emplacement (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    salle_id  INTEGER NOT NULL REFERENCES salle(id),
    rangee    TEXT NOT NULL CHECK (length(rangee) = 1),
    etage     TEXT NOT NULL CHECK (etage IN ('S','H','HH','HHH','HHHH','HHHHH')),
    numero    TEXT NOT NULL,
    UNIQUE (salle_id, rangee, etage, numero)
);

CREATE TABLE IF NOT EXISTS produit (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    nature            TEXT,
    categorie         TEXT,
    origine           TEXT,
    distillerie       TEXT,
    date_distillation TEXT,
    date_reception    TEXT,
    degre             REAL NOT NULL,
    volume_litres     REAL NOT NULL,
    volume_restant    REAL NOT NULL,
    num_lot           TEXT,
    num_isagri        TEXT,
    num_import        TEXT,
    prix_lap          REAL
);

CREATE TABLE IF NOT EXISTS contenant (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    numero              TEXT NOT NULL UNIQUE,
    origine             TEXT,
    impregnation        TEXT,
    detail_impregnation TEXT,
    contenance          REAL NOT NULL,
    emplacement_id      INTEGER REFERENCES emplacement(id),
    date_reception      TEXT,
    num_import          TEXT,
    etat                INTEGER NOT NULL DEFAULT 1 CHECK (etat BETWEEN 1 AND 4),
    prix                REAL,
    fournisseur         TEXT,
    volume_actuel       REAL NOT NULL DEFAULT 0,
    degre_actuel        REAL,
    lap_actuel          REAL NOT NULL DEFAULT 0,
    contenu_dominant_id INTEGER
);

CREATE TABLE IF NOT EXISTS contenu (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    contenant_id INTEGER NOT NULL REFERENCES contenant(id),
    produit_id   INTEGER NOT NULL REFERENCES produit(id),
    volume       REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS cuvee (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nom             TEXT NOT NULL,
    num_isagri      TEXT,
    date_assemblage TEXT,
    volume_total    REAL,
    degre           REAL,
    lap             REAL
);

CREATE TABLE IF NOT EXISTS operation (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    type      TEXT NOT NULL CHECK (type IN ('entonnage','deplacement','transfert','assemblage','inventaire')),
    date_op   TEXT NOT NULL DEFAULT (datetime('now')),
    operateur TEXT,
    cuvee_id  INTEGER REFERENCES cuvee(id),
    note      TEXT
);

CREATE TABLE IF NOT EXISTS ligne_operation (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    operation_id         INTEGER NOT NULL REFERENCES operation(id),
    contenant_id         INTEGER NOT NULL REFERENCES contenant(id),
    produit_id           INTEGER REFERENCES produit(id),
    volume               REAL,
    degre                REAL,
    sens                 TEXT CHECK (sens IN ('entree','sortie')),
    emplacement_avant_id INTEGER REFERENCES emplacement(id),
    emplacement_apres_id INTEGER REFERENCES emplacement(id)
);

CREATE INDEX IF NOT EXISTS idx_contenu_contenant ON contenu(contenant_id);
CREATE INDEX IF NOT EXISTS idx_contenu_produit   ON contenu(produit_id);
CREATE INDEX IF NOT EXISTS idx_ligneop_operation ON ligne_operation(operation_id);
CREATE INDEX IF NOT EXISTS idx_ligneop_contenant ON ligne_operation(contenant_id);
CREATE INDEX IF NOT EXISTS idx_refvaleur_type    ON ref_valeur(type);
