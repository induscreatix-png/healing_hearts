<?php
function apiListGalleryPosts($action, $data)
{
    return sql(
        'SELECT id,title,caption,image_path,created_at FROM gallery_posts ORDER BY created_at DESC,id DESC',
    )->fetchAll();
}

function apiCreateGalleryPost($action, $data)
{
    $user = auth(['admin']);
    need($data, ['title']);

    $title = trim($data['title']);
    $caption = trim((string)($data['caption'] ?? ''));
    if ($title === '' || strlen($title) > 160) {
        fail('Title must be between 1 and 160 characters');
    }
    if (strlen($caption) > 2000) {
        fail('Caption must be 2000 characters or fewer');
    }

    $upload = $_FILES['image'] ?? null;
    if (!$upload || $upload['error'] === UPLOAD_ERR_NO_FILE) {
        fail('Choose an image to upload');
    }
    if ($upload['error'] !== UPLOAD_ERR_OK) {
        fail('Image upload failed');
    }
    if ($upload['size'] < 1 || $upload['size'] > 5 * 1024 * 1024) {
        fail('Image must be larger than 0 bytes and no larger than 5 MB');
    }

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($upload['tmp_name']);
    $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!isset($extensions[$mime])) {
        fail('Image must be a JPG, PNG, or WebP file');
    }

    $directory = API_ROOT.'/uploads/gallery';
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        fail('Could not prepare gallery image storage', 500);
    }

    $filename = bin2hex(random_bytes(16)).'.'.$extensions[$mime];
    $imageFile = $directory.'/'.$filename;
    if (!move_uploaded_file($upload['tmp_name'], $imageFile)) {
        fail('Could not save gallery image', 500);
    }

    $imagePath = 'uploads/gallery/'.$filename;
    try {
        sql(
            'INSERT INTO gallery_posts(title,caption,image_path,created_by) VALUES(?,?,?,?)',
            [$title, $caption, $imagePath, $user['id']],
        );
    } catch (Throwable $error) {
        if (is_file($imageFile) && !unlink($imageFile)) {
            error_log('Could not remove unreferenced gallery image: '.$imageFile);
        }
        throw $error;
    }

    return ['ok' => true];
}

function apiDeleteGalleryPost($action, $data)
{
    auth(['admin']);
    need($data, ['id']);
    $postId = (int)$data['id'];
    if ($postId < 1) {
        fail('Invalid gallery post');
    }

    $post = sql(
        'SELECT image_path FROM gallery_posts WHERE id=?',
        [$postId],
    )->fetch();
    if (!$post) {
        fail('Gallery post not found', 404);
    }

    sql('DELETE FROM gallery_posts WHERE id=?', [$postId]);
    $prefix = 'uploads/gallery/';
    if (strpos($post['image_path'], $prefix) !== 0) {
        error_log('Gallery post has an unexpected image path: '.$post['image_path']);
        return ['ok' => true, 'warning' => 'Post deleted, but its image could not be removed'];
    }

    $filename = substr($post['image_path'], strlen($prefix));
    if ($filename === '' || basename($filename) !== $filename) {
        error_log('Gallery post has an invalid image filename');
        return ['ok' => true, 'warning' => 'Post deleted, but its image could not be removed'];
    }

    $imageFile = API_ROOT.'/uploads/gallery/'.$filename;
    if (is_file($imageFile) && !unlink($imageFile)) {
        error_log('Deleted gallery post but could not remove image: '.$imageFile);
        return ['ok' => true, 'warning' => 'Post deleted, but its image could not be removed'];
    }

    return ['ok' => true];
}
