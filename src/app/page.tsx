import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage({
  searchParams,
}: {
  searchParams: { page?: string }
}) {
  const supabase = await createClient()
  const currentPage = parseInt(searchParams.page || '1')
  const pageSize = 5
  const from = (currentPage - 1) * pageSize
  const to = from + pageSize - 1

  // 1. Lấy tổng số bài viết để tính số trang
  const { count: totalPosts } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'published')

  const totalPages = Math.ceil((totalPosts || 0) / pageSize)

  // 2. Lấy bài viết theo range (phân trang)
  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles (
        display_name,
        avatar_url
      )
    `)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, to)

  if (error) {
    console.error('Error fetching posts:', error)
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Bài viết mới nhất</h1>

      {posts && posts.length > 0 ? (
        <>
          <div className="space-y-6 mb-12">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white p-6 rounded-lg shadow border border-gray-200"
              >
                <Link href={`/posts/${post.slug}`}>
                  <h2 className="text-2xl font-semibold hover:text-blue-600 transition-colors">
                    {post.title}
                  </h2>
                </Link>
                
                {post.excerpt && (
                  <p className="text-gray-600 mt-2">{post.excerpt}</p>
                )}
                
                <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                  <span>
                    Bởi {post.profiles?.display_name || 'Ẩn danh'}
                  </span>
                  <span>•</span>
                  <span>
                    {post.published_at 
                      ? new Date(post.published_at).toLocaleDateString('vi-VN')
                      : 'Chưa xuất bản'}
                  </span>
                </div>
                
                <Link
                  href={`/posts/${post.slug}`}
                  className="inline-block mt-4 text-blue-600 hover:text-blue-500"
                >
                  Đọc tiếp →
                </Link>
              </article>
            ))}
          </div>

          {/* Điều hướng phân trang */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4">
              <Link
                href={`/?page=${currentPage - 1}`}
                className={`px-4 py-2 border rounded-md ${currentPage <= 1 ? 'pointer-events-none opacity-50' : 'hover:bg-gray-50'}`}
              >
                Trước
              </Link>
              <span className="text-sm font-medium">
                Trang {currentPage} / {totalPages}
              </span>
              <Link
                href={`/?page=${currentPage + 1}`}
                className={`px-4 py-2 border rounded-md ${currentPage >= totalPages ? 'pointer-events-none opacity-50' : 'hover:bg-gray-50'}`}
              >
                Sau
              </Link>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500">Chưa có bài viết nào.</p>
        </div>
      )}
    </main>
  )
}
