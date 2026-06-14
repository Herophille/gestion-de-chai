-- =====================================================================
-- Schéma SQLite — gestion de stock de fûts de spiritueux
-- =====================================================================

PRAGMA foreign_keys = ON;

-- Listes de référence (menus déroulants pré-remplis)
-- type : 'nature' | 'categorie' | 'origine' | 'distillerie'
--      | 'fournisseur' | 'impregnation'
--      | 'salle' | 'rangee' | 'etage' | 'numero_emplacement'
--      | 'etat'
CREATE TABLE IF NOT EXISTS ref_valeur (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    type    TEXT NOT NULL,
    valeur  TEXT NOT NULL,
    UNIQUE (type, valeur)
);

-- Emplacements physiques : salle / rangée / étage / numéro
CREATE TABLE IF NOT EXISTS emplacement (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    salle   TEXT NOT NULL,
    rangee  TEXT NOT NULL,
    etage   TEXT NOT NULL,
    numero  TEXT NOT NULL,
    UNIQUE (salle, rangee, etage, numero)
);

-- Produits : lot de spiritueux reçu en vrac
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

-- Contenants (fûts)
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

-- Contenu d'un fût : une ligne par origine présente
CREATE TABLE IF NOT EXISTS contenu (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    contenant_id INTEGER NOT NULL REFERENCES contenant(id),
    produit_id   INTEGER NOT NULL REFERENCES produit(id),
    volume       REAL NOT NULL
);

-- Cuvées : sortie de stock par assemblage
CREATE TABLE IF NOT EXISTS cuvee (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nom             TEXT NOT NULL,
    num_isagri      TEXT,
    date_assemblage TEXT,
    volume_total    REAL,
    degre           REAL,
    lap             REAL
);

-- Journal des opérations (immuable)
-- type : 'entonnage' | 'deplacement' | 'transfert' | 'assemblage' | 'inventaire'
CREATE TABLE IF NOT EXISTS operation (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    type      TEXT NOT NULL CHECK (type IN
                  ('entonnage','deplacement','transfert','assemblage','inventaire')),
    date_op   TEXT NOT NULL DEFAULT (datetime('now')),
    operateur TEXT,
    cuvee_id  INTEGER REFERENCES cuvee(id),
    note      TEXT
);

-- Détail d'une opération : une ligne par fût concerné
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

-- Index
CREATE INDEX IF NOT EXISTS idx_contenu_contenant ON contenu(contenant_id);
CREATE INDEX IF NOT EXISTS idx_contenu_produit   ON contenu(produit_id);
CREATE INDEX IF NOT EXISTS idx_ligneop_operation ON ligne_operation(operation_id);
CREATE INDEX IF NOT EXISTS idx_ligneop_contenant ON ligne_operation(contenant_id);
CREATE INDEX IF NOT EXISTS idx_refvaleur_type    ON ref_valeur(type);
