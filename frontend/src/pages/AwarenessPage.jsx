import React, { useState } from 'react';
import ArticleAdminSection from '../components/dashboard/ArticleAdminSection.jsx';
import './awareness.css';
import './admin-pages.css';

export default function AwarenessPage({ articles, isAdmin = false, form, update, onSubmit }) {
    const [selectedCategory, setSelectedCategory] = useState('');
    const categories = [...new Set(articles.map((article) => article.category).filter(Boolean))];
    const visibleArticles = selectedCategory
        ? articles.filter((article) => article.category === selectedCategory)
        : articles;

    return (
        <main className="awareness-page">
            <div className="awareness-hero">
                <div className="awareness-hero-copy">
                    <span className="eyebrow">WELLNESS LIBRARY</span>
                    <h1>Health awareness</h1>
                    <p>Clear, trusted information to help you make informed choices about your health and wellbeing.</p>
                </div>
                <div className="awareness-hero-note">
                    <span className="awareness-hero-icon" aria-hidden="true">+</span>
                    <div>
                        <strong>Learn. Prevent. Thrive.</strong>
                        <small>Educational content — not a substitute for professional medical advice.</small>
                    </div>
                </div>
            </div>
            {isAdmin && (
                <section className="admin-form-panel">
                    <div>
                        <h2>Publish an article</h2>
                        <p>Add educational content to the awareness library.</p>
                    </div>
                    <ArticleAdminSection form={form} update={update} onSubmit={onSubmit} />
                </section>
            )}
            <section className="awareness-library" aria-labelledby="awareness-library-title">
                <div className="awareness-library-heading">
                    <div>
                        <span className="eyebrow">EXPLORE TOPICS</span>
                        <h2 id="awareness-library-title">Your health guide</h2>
                    </div>
                    <span className="awareness-count">
                        {visibleArticles.length} {visibleArticles.length === 1 ? 'article' : 'articles'}
                    </span>
                </div>
                <div className="awareness-filter" aria-label="Filter awareness articles">
                    <button
                        type="button"
                        className={!selectedCategory ? 'active' : ''}
                        onClick={() => setSelectedCategory('')}
                    >
                        All topics
                    </button>
                    {categories.map((category) => (
                        <button
                            type="button"
                            key={category}
                            className={selectedCategory === category ? 'active' : ''}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </section>
            <div className="awareness-grid">
                {visibleArticles.map((article, index) => (
                    <article className="awareness-card" key={article.id}>
                        <div className="awareness-card-accent">
                            <span>{String(index + 1).padStart(2, '0')}</span>
                            <span className="awareness-card-icon" aria-hidden="true">+</span>
                        </div>
                        <div className="awareness-card-content">
                            <span className="awareness-category">{article.category}</span>
                            <h3>{article.title}</h3>
                            <p className="articlebody">{article.content}</p>
                        </div>
                    </article>
                ))}
            </div>
            {!visibleArticles.length && <p>No awareness articles are available for this topic yet.</p>}
        </main>
    );
}
