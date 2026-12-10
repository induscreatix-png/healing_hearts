CREATE TABLE gallery_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    caption TEXT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    KEY idx_gallery_posts_created_at (created_at),
    FOREIGN KEY (created_by) REFERENCES users(id)
);
