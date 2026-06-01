import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, ThumbsUp, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  likes: number;
}

const MOCK_POSTS: Post[] = [
  {
    id: 'post-1',
    title: '그룹 일정 투표 기능이 정말 편리해요!',
    content: '친구들과 모임 날짜 잡을 때 너무 유용하게 쓰고 있습니다.',
    author: '김민지',
    createdAt: '2026-04-08',
    likes: 12,
  },
  {
    id: 'post-2',
    title: '모바일 앱도 만들어주세요',
    content: '앱으로도 사용할 수 있으면 더 좋을 것 같아요!',
    author: '이준혁',
    createdAt: '2026-04-07',
    likes: 8,
  },
];

const BoardPage = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newPost: Post = {
      id: `post-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      author: '나',
      createdAt: new Date().toISOString().slice(0, 10),
      likes: 0,
    };

    setPosts((prev) => [newPost, ...prev]);
    setTitle('');
    setContent('');
    setIsSubmitting(false);
  };

  const handleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)),
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* 뒤로가기 */}
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft className="h-4 w-4" />
        홈으로
      </button>

      <div className="mb-8 flex items-center gap-3">
        <MessageSquare className="h-6 w-6 text-purple-600" />
        <h1 className="text-2xl font-bold text-gray-900">피드백 게시판</h1>
      </div>

      {/* 글 작성 폼 */}
      <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <h2 className="mb-4 font-semibold text-gray-800">의견 남기기</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              placeholder="제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="content">내용</Label>
            <Textarea
              id="content"
              placeholder="불편한 점이나 개선 아이디어를 알려주세요"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={4}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              <Send className="mr-1.5 h-4 w-4" />
              {isSubmitting ? '등록 중...' : '등록'}
            </Button>
          </div>
        </form>
      </div>

      {/* 게시글 목록 */}
      <div className="space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
          >
            <h3 className="font-semibold text-gray-900">{post.title}</h3>
            <p className="mt-2 text-sm text-gray-600">{post.content}</p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>{post.author}</span>
                <span>·</span>
                <span>{post.createdAt}</span>
              </div>
              <button
                type="button"
                onClick={() => handleLike(post.id)}
                className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-500 transition-colors hover:border-purple-300 hover:text-purple-600"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                {post.likes}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BoardPage;
