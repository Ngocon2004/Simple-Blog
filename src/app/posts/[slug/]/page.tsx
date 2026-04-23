import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import ReactMarkdown from 'react-markdown'
import { CommentForm } from '@/components/posts/comment-form'
import { RealtimeComments } from '@/components/posts/realtime-comments'
import { LikeButton } from '@/components/posts/like-button'

interface PostPageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const supabase = await createClient()
  
  const { data: post } = await supabase
    .from('posts')
    .select('title, excerpt')
    .eq('slug', params.slug)
    .eq('status', 'published')
    .single()

  return {
    title: post?.title || 'Bài viết',
    description: post?.excerpt || '',
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const supabase = await createClient()

  // 1. Lấy bài viết
  const { data: post, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles (
        display_name,
        avatar_url
      )
    `)
    .eq('slug', params.slug)
    .eq('status', 'published')
    .single()

  if (error || !post) {
    notFound()
  }

  // 2. Lấy thông tin user hiện tại
  const { data: { user } } = await supabase.auth.getUser()

  // 3. Lấy số lượng like
  const { count: likesCount } = await supabase
    .from('likes')
    .select('*', { count: 'exact', head: true })
    .eq('post_id', post.id)

  // 4. Kiểm tra user hiện tại đã like chưa
  let isLiked = false
  if (user) {
    const { data: likeData } = await supabase
      .from('likes')
      .select('*')
      .eq('post_id', post.id)
      .eq('user_id', user.id)
      .single()
    
    if (likeData) isLiked = true
  }

  // 5. Lấy comments
  const { data: comments } = await supabase
    .from('comments')
    .select(`
      *,
      profiles (
        display_name,
        avatar_url
      )
    `)
    .eq('post_id', post.id)
    .order('created_at', { ascending: true })

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <article>
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
          
          <div className="flex items-center justify-between gap-4 text-gray-500 mb-6">
            <div className="flex items-center gap-4">
              <span>Bởi {post.profiles?.display_name || 'Ẩn danh'}</span>
              <span>•</span>
              <time>
                {post.published_at 
                  ? new Date(post.published_at).toLocaleDateString('vi-VN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : ''}
              </time>
            </div>
            
            {/* Tích hợp Nút Like */}
            <LikeButton 
              postId={post.id} 
              initialLikesCount={likesCount || 0} 
              initialIsLiked={isLiked} 
              userId={user?.id}
            />
          </div>
        </header>

        <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
          <ReactMarkdown>{post.content || ''}</ReactMarkdown>
        </div>
      </article>

      {/* Comments Section */}
      <section className="border-t pt-8">
        <h2 className="text-2xl font-bold mb-6">
          Bình luận ({comments?.length || 0})
        </h2>

        {user ? (
          <div className="mb-8">
            <CommentForm postId={post.id} />
          </div>
        ) : (
          <p className="text-gray-500 mb-8 italic">
            Vui lòng <a href="/login" className="text-blue-600 hover:underline">đăng nhập</a> để bình luận.
          </p>
        )}

        <RealtimeComments postId={post.id} initialComments={comments || []} />
      </section>
    </main>
  )
}
