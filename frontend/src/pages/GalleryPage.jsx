import React, { useState } from 'react';
import { getProfilePictureUrl } from '../utils/profilePicture.js';
import './gallery.css';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function GalleryPage({ posts, isAdmin, onUpload, onDelete }) {
    const [title, setTitle] = useState('');
    const [caption, setCaption] = useState('');
    const [image, setImage] = useState(null);
    const [fileError, setFileError] = useState('');
    const [uploading, setUploading] = useState(false);

    function selectImage(event) {
        const selectedImage = event.target.files?.[0] || null;
        if (selectedImage && selectedImage.size > MAX_IMAGE_SIZE) {
            setFileError('Choose an image smaller than 5 MB.');
            event.target.value = '';
            setImage(null);
            return;
        }

        setFileError('');
        setImage(selectedImage);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!image) {
            setFileError('Choose an image to upload.');
            return;
        }

        const data = new FormData();
        data.append('title', title);
        data.append('caption', caption);
        data.append('image', image);

        setUploading(true);
        try {
            const result = await onUpload(data);
            if (result) {
                setTitle('');
                setCaption('');
                setImage(null);
                setFileError('');
                event.target.reset();
            }
        } finally {
            setUploading(false);
        }
    }

    return (
        <main className="gallery-page">
            <div className="pagehead">
                <span className="eyebrow">HOSPITAL UPDATES</span>
                <h1>Gallery &amp; news</h1>
                <p>Hospital announcements, community updates, and moments from our work.</p>
            </div>

            {isAdmin && (
                <section className="gallery-admin panel">
                    <div>
                        <h2>Share a new post</h2>
                        <p>Upload an image with a title and optional caption. Use non-identifying images only; do not upload patient photos.</p>
                    </div>
                    <form className="form" onSubmit={handleSubmit}>
                        <label>
                            Title
                            <input
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                maxLength="160"
                                required
                            />
                        </label>
                        <label>
                            Caption <span className="gallery-optional">(optional)</span>
                            <textarea
                                value={caption}
                                onChange={(event) => setCaption(event.target.value)}
                                maxLength="2000"
                            />
                        </label>
                        <label>
                            Image
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={selectImage}
                                required
                            />
                            <small>JPG, PNG, or WebP; up to 5 MB. No patient photos.</small>
                        </label>
                        {fileError && <p className="gallery-error" role="alert">{fileError}</p>}
                        <button disabled={uploading}>{uploading ? 'Publishing…' : 'Publish post'}</button>
                    </form>
                </section>
            )}

            <div className="gallery-heading">
                <h2>Latest updates</h2>
                <span>{posts.length} {posts.length === 1 ? 'post' : 'posts'}</span>
            </div>
            {posts.length ? (
                <div className="gallery-grid">
                    {posts.map((post) => (
                        <article className="panel gallery-card" key={post.id}>
                            <img
                                className="gallery-card-image"
                                src={getProfilePictureUrl(post.image_path)}
                                alt={post.title}
                                loading="lazy"
                            />
                            <div className="gallery-card-content">
                                <time dateTime={post.created_at}>
                                    {new Date(post.created_at.replace(' ', 'T')).toLocaleString()}
                                </time>
                                <h3>{post.title}</h3>
                                {post.caption && <p>{post.caption}</p>}
                                {isAdmin && (
                                    <button className="tiny outline" onClick={() => onDelete(post)}>
                                        Delete post
                                    </button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="panel gallery-empty">
                    <h3>No posts yet</h3>
                    <p>Hospital updates will appear here when they are published.</p>
                </div>
            )}
        </main>
    );
}
