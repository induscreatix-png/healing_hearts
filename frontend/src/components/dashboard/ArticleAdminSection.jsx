import React from 'react';
import { ActionForm, InputField, TextareaField } from '../FormFields.jsx';

export default function ArticleAdminSection({ form, update, onSubmit }) {
    return (
        <section id="articles-admin">
            <h2>Publish awareness article</h2>
            <ActionForm onSubmit={() => onSubmit('article_create')} submitLabel="Publish article">
                <InputField form={form} update={update} field="title" label="Title" />
                <InputField form={form} update={update} field="category" label="Category" />
                <TextareaField form={form} update={update} field="content" label="Article content" required />
            </ActionForm>
        </section>
    );
}
