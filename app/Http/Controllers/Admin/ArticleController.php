<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ArticleRequest;
use App\Models\Article;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    public function store(ArticleRequest $request): RedirectResponse
    {
        Gate::authorize('create', Article::class);

        $data = $this->preparePayload($request);
        unset($data['thumbnail_file']);

        Article::create($data);

        return back()->with('success', 'Artikel berhasil ditambahkan.');
    }

    public function update(ArticleRequest $request, Article $article): RedirectResponse
    {
        Gate::authorize('update', $article);

        $data = $this->preparePayload($request, $article);
        unset($data['thumbnail_file']);

        $article->update($data);

        return back()->with('success', 'Artikel berhasil diperbarui.');
    }

    public function destroy(Article $article): RedirectResponse
    {
        Gate::authorize('delete', $article);

        $article->delete();

        return back()->with('success', 'Artikel berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        abort_if(config('roast.demo_mode'), 403, 'Hapus massal dinonaktifkan pada mode demo publik.');
        Gate::authorize('create', Article::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:articles,id'],
        ]);

        Article::whereIn('id', $validated['ids'])->delete();

        return back()->with('success', 'Artikel terpilih berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function preparePayload(ArticleRequest $request, ?Article $existing = null): array
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail_file')) {
            abort_if(config('roast.demo_mode'), 403, 'Upload file dinonaktifkan pada mode demo publik.');
            $path = $request->file('thumbnail_file')->store('articles', 'public');
            $data['thumbnail'] = '/storage/'.$path;
        }

        $data['slug'] = $data['slug'] ?? Str::slug($data['title']);
        $isPublished = (bool) ($data['is_published'] ?? ($existing?->is_published ?? false));
        $data['is_published'] = $isPublished;
        $data['published_at'] = $data['published_at']
            ?? ($isPublished ? ($existing?->published_at ?? now()) : null);

        return $data;
    }
}
