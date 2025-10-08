

import React from 'react'
import { Link, router, useForm } from '@inertiajs/react';

interface LinkData {
    id: number;
    code: string;
    long_url: string;
    clicks: number;
    created_at: string;
    updated_at: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface LinksData {
    data: LinkData[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface IndexProps {
    links: LinksData;
    q?: string;
    base: string;
}

export default function Index({ links, q, base }: IndexProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        long_url: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/links', {
            onSuccess: () => reset('long_url'),
        });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const searchQuery = formData.get('q') as string;

        router.get('/', { q: searchQuery }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleDelete = (linkId: number) => {
        if (confirm('Are you sure you want to delete this link?')) {
            router.delete(`/links/${linkId}`, {
                preserveScroll: true,
            });
        }
    };

    
    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>URL Shortener App</h1>

            {/* Create short URL form */}
            <form onSubmit={handleSubmit} style={{ marginBottom: '30px', textAlign: 'center' }}>
                <div style={{ marginBottom: '10px' }}>
                    <input
                        type="url"
                        placeholder="https://example.com/..."
                        value={data.long_url}
                        onChange={(e) => setData('long_url', e.target.value)}
                        required
                        style={{
                            padding: '10px',
                            width: '400px',
                            marginRight: '10px',
                            border: '1px solid #ddd',
                            borderRadius: '4px'
                        }}
                    />
                    <button
                        type="submit"
                        disabled={processing}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: processing ? 'not-allowed' : 'pointer',
                            opacity: processing ? 0.6 : 1
                        }}
                    >
                        {processing ? 'Creating...' : 'Click to Shorten URL'}
                    </button>
                </div>
                {errors.long_url && (
                    <div style={{ color: 'red', fontSize: '14px' }}>
                        {errors.long_url}
                    </div>
                )}
            </form>

            {/* Search form */}
            <form onSubmit={handleSearch} style={{ marginBottom: '30px', textAlign: 'center' }}>
                <input
                    name="q"
                    defaultValue={q ?? ''}
                    placeholder="Search Long URL here..."
                    style={{
                        padding: '10px',
                        width: '300px',
                        marginRight: '10px',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                    }}
                />
                <button
                    type="submit"
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Search
                </button>
            </form>

            {/* Links table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f8f9fa' }}>
                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>
                            Shortened URL
                        </th>
                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>
                            Long URL
                        </th>
                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>
                            Clicks
                        </th>
                        <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {links.data.length > 0 ? (
                        links.data.map((link) => (
                            <tr key={link.id}>
                                <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                    <a
                                        href={`${base}/r/${link.code}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{ color: '#007bff', textDecoration: 'none' }}
                                    >
                                        {base}/r/{link.code}
                                    </a>
                                </td>
                                <td style={{ padding: '12px', border: '1px solid #ddd', wordBreak: 'break-all' }}>
                                    {link.long_url}
                                </td>
                                <td style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>
                                    {link.clicks}
                                </td>
                                <td style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'center' }}>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(link.id)}
                                        style={{
                                            padding: '6px 12px',
                                            backgroundColor: '#dc3545',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan={4}
                                style={{
                                    padding: '20px',
                                    border: '1px solid #ddd',
                                    textAlign: 'center',
                                    color: '#666'
                                }}
                            >
                                {q ? `No links found for "${q}"` : 'No links created yet'}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Pagination */}
            {links.links.length > 3 && (
                <div style={{ textAlign: 'center' }}>
                    {links.links.map((paginationLink, i) =>
                        paginationLink.url ? (
                            <Link
                                key={i}
                                href={paginationLink.url}
                                preserveScroll
                                style={{
                                    display: 'inline-block',
                                    padding: '8px 12px',
                                    margin: '0 2px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    textDecoration: 'none',
                                    color: paginationLink.active ? 'white' : '#007bff',
                                    backgroundColor: paginationLink.active ? '#007bff' : 'white'
                                }}
                            >
                                <span dangerouslySetInnerHTML={{ __html: paginationLink.label }} />
                            </Link>
                        ) : (
                            <span
                                key={i}
                                style={{
                                    display: 'inline-block',
                                    padding: '8px 12px',
                                    margin: '0 2px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    color: '#666',
                                    backgroundColor: '#f8f9fa'
                                }}
                            >
                                <span dangerouslySetInnerHTML={{ __html: paginationLink.label }} />
                            </span>
                        ),
                    )}
                </div>
            )}
        </div>
    )
}
