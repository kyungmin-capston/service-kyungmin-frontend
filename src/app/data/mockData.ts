export interface Post {
  id: number;
  author: {
    name: string;
    avatar: string;
    time: string;
  };
  category: string;
  content: string;
  images?: string[];
  image?: string;
  date?: string;
  likes: number;
  comments: number;
  views?: number;
}

export interface Comment {
  id: number;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  time: string;
  replies?: Comment[];
}

export const posts: Post[] = [
  {
    id: 1,
    author: {
      name: "멍멍이집사",
      avatar: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXQlMjBwcm9maWxlJTIwcGljdHVyZXxlbnwxfHx8fDE3NzYzODg1MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      time: "2시간 전",
    },
    category: "질문",
    content: "강아지 산책 시간은 보통 얼마나 하시나요? 저희 강아지는 아침에 30분, 저녁에 1시간 정도 산책하는데 충분할까요?",
    images: ["https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwd2Fsa2luZyUyMHBhcmt8ZW58MXx8fHwxNzc2Mzg4NTMxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"],
    image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwd2Fsa2luZyUyMHBhcmt8ZW58MXx8fHwxNzc2Mzg4NTMxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2026-04-17",
    likes: 24,
    comments: 8,
    views: 234,
  },
  {
    id: 2,
    author: {
      name: "골든러버",
      avatar: "https://images.unsplash.com/photo-1615233500064-caa995e2f9dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBwdXBweXxlbnwxfHx8fDE3NzYzNDY2MDR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      time: "5시간 전",
    },
    category: "팁",
    content: "강아지 목욕 후 드라이할 때 꿀팁! 간식 주면서 하면 훨씬 순해져요 🐶",
    image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2026-04-16",
    likes: 42,
    comments: 12,
    views: 567,
  },
  {
    id: 3,
    author: {
      name: "냥이사랑",
      avatar: "https://images.unsplash.com/photo-1767043465686-d9a05e58a06a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXQlMjBwbGF5aW5nJTIwaG9tZXxlbnwxfHx8fDE3NzYzODg1MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      time: "1일 전",
    },
    category: "일상",
    content: "오늘 고양이가 처음으로 제 무릎에 앉았어요 ㅠㅠ 너무 감동이에요",
    images: ["https://images.unsplash.com/photo-1767043465686-d9a05e58a06a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXQlMjBwbGF5aW5nJTIwaG9tZXxlbnwxfHx8fDE3NzYzODg1MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"],
    image: "https://images.unsplash.com/photo-1767043465686-d9a05e58a06a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXQlMjBwbGF5aW5nJTIwaG9tZXxlbnwxfHx8fDE3NzYzODg1MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2026-04-15",
    likes: 56,
    comments: 15,
    views: 423,
  },
  {
    id: 4,
    author: {
      name: "산책매니아",
      avatar: "https://images.unsplash.com/photo-1602463504966-d851a0e4d319?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjB3YWxraW5nJTIwZG9nJTIwc3RyZWV0fGVufDF8fHx8MTc3NjM4ODUzMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      time: "2일 전",
    },
    category: "후기",
    content: "한강공원 강아지 놀이터 다녀왔어요! 시설도 좋고 강아지들도 많아서 좋았습니다",
    images: ["https://images.unsplash.com/photo-1602463504966-d851a0e4d319?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjB3YWxraW5nJTIwZG9nJTIwc3RyZWV0fGVufDF8fHx8MTc3NjM4ODUzMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"],
    image: "https://images.unsplash.com/photo-1602463504966-d851a0e4d319?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjB3YWxraW5nJTIwZG9nJTIwc3RyZWV0fGVufDF8fHx8MTc3NjM4ODUzMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2026-04-14",
    likes: 33,
    comments: 6,
    views: 189,
  },
];

export const comments: { [key: number]: Comment[] } = {
  1: [
    {
      id: 1,
      author: {
        name: "강아지러버",
        avatar: "https://images.unsplash.com/photo-1615233500064-caa995e2f9dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBwdXBweXxlbnwxfHx8fDE3NzYzNDY2MDR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      },
      content: "저는 아침 저녁 각각 40분씩 하고 있어요!",
      time: "1시간 전",
      replies: [
        {
          id: 11,
          author: {
            name: "멍멍이집사",
            avatar: "https://images.unsplash.com/photo-1741666033972-3e8b1f9fe6d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXQlMjBwcm9maWxlJTIwcGljdHVyZXxlbnwxfHx8fDE3NzYzODg1MzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
          },
          content: "오 그 정도면 충분하겠네요! 감사합니다",
          time: "30분 전",
        },
      ],
    },
    {
      id: 2,
      author: {
        name: "산책왕",
        avatar: "https://images.unsplash.com/photo-1602463504966-d851a0e4d319?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjB3YWxraW5nJTIwZG9nJTIwc3RyZWV0fGVufDF8fHx8MTc3NjM4ODUzMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      },
      content: "강아지 크기와 견종에 따라 다른데, 소형견은 30분씩이면 충분해요",
      time: "45분 전",
    },
  ],
};