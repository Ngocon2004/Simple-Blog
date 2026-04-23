import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string }
}) {
  const query = searchParams.q || ''
  const supabase = await createClient()
  
  let posts: any[] = []
  
  if (query) {
    // Sử dụng tính năng Full-text search của PostgreSQL thông qua Supabase
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles (
          display_name
        )
      `)
      .eq('status', 'published')
      .textSearch('title', query, {
        type: 'websearch',
        config: 'english'
      })
      .order('published_at', { ascending: false })

    if (!error) posts = data
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Tìm kiếm bài viết</h1>
      
      <form action="/search" method="GET" className="mb-12">
        <div className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Nhập từ khóa tìm kiếm..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Tìm kiếm
          </button>
        </div>
      </form>

      {query && (
        <div className="mb-8">
          <p className="text-gray-600">
            Kết quả tìm kiếm cho: <span className="font-bold text-gray-900">"{query}"</span>
          </p>
          <p className="text-sm text-gray-500">{posts.length} bài viết được tìm thấy</p>
        </div>
      )}

      <div className="space-y-6">
        {posts.map((post) => (
          <article key={post.id} className="p-6 bg-white rounded-lg shadow border border-gray-100">
            <Link href={`/posts/${post.slug}`}>
              <h2 className="text-2xl font-bold hover:text-blue-600 transition-colors mb-2">
                {post.title}
              </h2>
            </Link>
            <p className="text-gray-600 mb-4">{post.excerpt}</p>
            <div className="flex items-center text-sm text-gray-400">
              <span>Bởi {post.profiles?.display_name || 'Ẩn danh'}</span>
              <span className="mx-2">•</span>
              <span>{new Date(post.published_at).toLocaleDateString('vi-VN')}</span>
            </div>
          </article>
        ))}
        
        {query && posts.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-500">Không tìm thấy bài viết nào phù hợp với từ khóa của bạn.</p>
          </div>
        )}
      </div>
    </main>
  )
}
