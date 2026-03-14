-- ============================================================
-- Lab Asset Manager - MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS lab_asset_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lab_asset_db;

CREATE TABLE IF NOT EXISTS admins (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(50)  NOT NULL DEFAULT 'ROLE_ADMIN',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(200) NOT NULL,
    code        VARCHAR(50)  NOT NULL UNIQUE,
    category    VARCHAR(50)  NOT NULL,
    quantity    INT          NOT NULL DEFAULT 0,
    threshold   INT          NOT NULL DEFAULT 5,
    created_at  DATETIME,
    updated_at  DATETIME,
    INDEX idx_items_code (code),
    INDEX idx_items_category (category)
);

CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    id_number   VARCHAR(50)  NOT NULL UNIQUE,
    type        VARCHAR(30)  NOT NULL,
    branch      VARCHAR(100),
    mobile      VARCHAR(10)  NOT NULL,
    gender      VARCHAR(10)  NOT NULL,
    created_at  DATETIME,
    INDEX idx_users_id_number (id_number)
);

CREATE TABLE IF NOT EXISTS stock_entries (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    supplier_name     VARCHAR(200) NOT NULL,
    company_name      VARCHAR(200) NOT NULL,
    bill_number       VARCHAR(100),
    bill_file_path    VARCHAR(500),
    supplied_date     DATE NOT NULL,
    quantity_supplied INT  NOT NULL,
    remarks           TEXT,
    item_id           BIGINT NOT NULL,
    created_at        DATETIME,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    INDEX idx_stock_item (item_id),
    INDEX idx_stock_date (supplied_date)
);

CREATE TABLE IF NOT EXISTS issue_records (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_date  DATE        NOT NULL,
    quantity    INT         NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'ISSUED',
    return_type VARCHAR(20) NOT NULL,
    return_date DATE,
    item_id     BIGINT NOT NULL,
    user_id     BIGINT NOT NULL,
    created_at  DATETIME,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_issue_item (item_id),
    INDEX idx_issue_user (user_id),
    INDEX idx_issue_status (status)
);

-- Default admin: admin@lab.com / admin123
INSERT IGNORE INTO admins (name, email, password, role)
VALUES ('Lab Administrator', 'admin@lab.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ROLE_ADMIN');
